-- 0012 — publish FROGGER (specs/29-ci-tests-and-versioning)
-- 0007 inserted it unpublished until its engine was registered, and it was then
-- published by hand, so a database built only from migrations was missing it.
-- Safe to run where it is already published.

update public.games
set is_published = true
where id = 'frogger';
