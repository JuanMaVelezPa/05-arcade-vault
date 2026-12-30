-- 0013 — cut long usernames at a complete word (specs/30-public-presentation)
-- 0008 cut a Google or GitHub name at exactly 10 characters, even in the middle
-- of a word: JUAN MANUEL VELEZ became JUAN MANUE. Now it keeps the complete
-- words that fit (JUAN). A single word longer than 10 is still cut at 10.
-- Safe to run more than once.

-- Same function as 0008; only the assignment of `base` changes.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_name  text;
  clean     text;
  base      text;
  candidate text;
  suffix    int := 0;
begin
  raw_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'username'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'user_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), '')
  );

  clean := regexp_replace(upper(coalesce(raw_name, '')), '[^A-Z0-9_ ]', '_', 'g');
  -- Longest start of up to 10 characters that ends at a space or at the end
  base := btrim(coalesce(
    substring(clean from '^(.{1,10})(?: |$)'),
    left(clean, 10)
  ));
  if base = '' then
    base := 'PLAYER';
  end if;

  candidate := base;
  loop
    begin
      insert into public.profiles (user_id, username)
      values (new.id, candidate);
      return new;
    exception when unique_violation then
      if exists (select 1 from public.profiles where user_id = new.id) then
        return new;
      end if;
      suffix := suffix + 1;
      candidate := btrim(left(base, 10 - length(suffix::text))) || suffix::text;
    end;
  end loop;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Correct the names that 0008 already cut, oldest account first. A profile is
-- touched only when its username is exactly what 0008 made from a longer stored
-- name, with or without its numeric suffix. Accounts with a `username` in their
-- metadata chose it in the sign-up form, so they are skipped. Every stored name
-- is compared because linking a second provider adds names after the sign-up.
do $$
declare
  r         record;
  candidate text;
  suffix    int;
begin
  for r in
    select distinct on (p.created_at, p.user_id) p.user_id, c.new_base
    from public.profiles p
    join auth.users u on u.id = p.user_id
    cross join lateral (values
      (1, u.raw_user_meta_data ->> 'user_name'),
      (2, u.raw_user_meta_data ->> 'full_name'),
      (3, u.raw_user_meta_data ->> 'name')
    ) as n (priority, raw_name)
    cross join lateral (
      select
        regexp_replace(upper(btrim(n.raw_name)), '[^A-Z0-9_ ]', '_', 'g') as clean,
        coalesce(substring(p.username from '[1-9][0-9]*$'), '') as old_suffix
    ) as s
    cross join lateral (
      select
        btrim(left(s.clean, 10)) as old_base,
        btrim(substring(s.clean from '^(.{1,10})(?: |$)')) as new_base
    ) as c
    where nullif(btrim(u.raw_user_meta_data ->> 'username'), '') is null
      and length(s.clean) > 10
      and c.new_base <> c.old_base -- null (one long word) is skipped too
      and p.username in (
        c.old_base,
        btrim(left(c.old_base, 10 - length(s.old_suffix))) || s.old_suffix
      )
    order by p.created_at, p.user_id, n.priority
  loop
    candidate := r.new_base;
    suffix := 0;
    loop
      begin
        update public.profiles set username = candidate where user_id = r.user_id;
        exit;
      exception when unique_violation then
        suffix := suffix + 1;
        candidate := btrim(left(r.new_base, 10 - length(suffix::text))) || suffix::text;
      end;
    end loop;

    update public.scores set player_name = candidate where user_id = r.user_id;
  end loop;
end
$$;
