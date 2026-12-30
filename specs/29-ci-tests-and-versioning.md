# 29 — CI, tests and versioned releases

**State:** Implemented
**Depends on:** 22-auth-sign-in-sign-up, 23-require-sign-in-for-scores, 24-security-hardening, 27-production-migration, 28-contact-fix-and-live-activity
**Date:** 2026-12-30

**Objective:** Update the dependencies and protect `main` with a CI that runs quality checks, unit tests and a Playwright smoke suite, ending in the first tagged release, `v1.0.0`.

## Why this spec exists

Arcade Vault is a portfolio project, and today nothing proves that it works:

- There are no tests and no CI. Vercel deploys whatever reaches `main`.
- `npm audit --omit=dev` reports 4 vulnerabilities (1 critical, 2 high, 1 moderate). The critical one is in `next` 16.3.5.
- The version is inconsistent: `package.json` says `0.1.0`, the footer says `v2.6.0`, and there are no tags or releases.

`branch-hub` already has a CI, CodeQL, a release workflow and a ruleset. This spec brings the same conventions here.

This is the first of two specs. Spec 30 covers the public presentation: repo name, domain, README and SEO.

## Scope

**In:**

- **Dependencies**, to the latest compatible versions:
  - `next` and `eslint-config-next` 16.5.3; `react` and `react-dom` 19.3.1.
  - `@supabase/ssr`, `@supabase/supabase-js`, `resend`, `tailwindcss`, `@tailwindcss/postcss` and `prettier` to their latest minor.
  - `npm audit fix` for transitive packages, without `--force`.
  - `eslint` stays on 9 and `typescript` on 5.
- **Node 24:** `.nvmrc` with `24`, `engines.node` `24.x` in `package.json`, and `@types/node` 24. Vercel reads `engines`.
- **Scripts** in `package.json`: `typecheck` (`next typegen && tsc --noEmit`), `test` (`vitest run`), `db:start`, `db:stop` and `test:e2e`.
- **Unit tests** with Vitest, next to the code they cover:
  - `lib/format.test.ts`: `formatPlays`, `formatScoreDate`, `formatTimeAgo`.
  - `lib/safe-next.test.ts`: valid paths and open-redirect attempts.
  - `lib/validation.test.ts`: email, password, username and score rules.
- `lib/validation.ts`: the pure rules move here from `app/actions/auth.ts` and `app/actions/scores.ts`, with no behaviour change. A `"use server"` file can only export async functions, so they cannot be tested where they are.
- **Local Supabase:** `supabase/config.toml`, so the Supabase CLI starts a local stack and applies `0001`–`0012` from zero. It contains no secrets.
- **Smoke suite** with Playwright (Chromium, desktop viewport) in `e2e/`:
  - `e2e/public.spec.ts`: the public pages load, and the five games start and reach GAME OVER.
  - `e2e/score.spec.ts`: a test user logs in, saves a score and sees it on the leaderboard.
  - `scripts/e2e.sh`: the single entry point, used locally and in CI.
- **Workflows** in `.github/workflows/`: `ci.yml`, `codeql.yml` and `release.yml`.
- `.github/scripts/changelog-section.sh`, copied from `branch-hub`.
- **Ruleset** `main-protection` on `main`, equal to the one in `branch-hub`, with this repo's required checks.
- **Versioning:** `CHANGELOG.md`, `package.json` at `1.0.0`, and a footer that reads the version from `package.json`.
- `CLAUDE.md` and `README.md`: the new commands. `CLAUDE.md` also drops "There is no test runner" and explains how to release.

**Out of scope (for future specs):**

- **Spec 30:** rename the repo to `arcade-vault`, publish on `arcade-vault.jotaeme.dev`, redirect the old Vercel URL, rewrite the README with screenshots, add a license, Open Graph and canonical metadata, and a scheduled availability check.
- **`jotaeme-dev` and `PersonalBranding` repos:** the `/apps` card, and the links in the CVs and the GitHub profile.
- Dependabot (offered and not chosen).
- ESLint 10 and TypeScript 7.
- Unit tests for the game engines, visual regression, and Firefox, WebKit or mobile projects in Playwright.
- OAuth, sign-up by email and password reset in the smoke suite.
- Applying migrations to Production from CI. The runbook of spec 27 stays manual.
- A CSP header, and UI copy fixes such as `1 RUNS SAVED`.

## Data model

This feature adds no database tables. Migration `0012_publish_frogger.sql` sets `is_published = true` on `frogger`, which `0007` left unpublished.

`lib/validation.ts` exposes the existing rules:

```ts
export const MAX_SCORE = 10_000_000;
export const MAX_GAME_ID = 64;

export function cleanEmail(value: unknown): string | null;
export function validPassword(value: unknown): value is string;
export function cleanUsername(value: unknown): string | null; // trimmed, upper case
export function validScore(value: unknown): value is number;
export function validGameId(value: unknown): value is string;
```

CI jobs. The names are the required checks of the ruleset:

| Job       | Runs                                                                               | Timeout |
| --------- | ---------------------------------------------------------------------------------- | ------- |
| `quality` | `npm ci`, `npm audit --omit=dev --audit-level=high`, format check, lint, typecheck | 10 min  |
| `unit`    | `npm ci`, `npm test`                                                               | 10 min  |
| `e2e`     | `npm ci`, local Supabase, production build, Playwright                             | 20 min  |

The three jobs are independent and run in parallel. The production build runs once, inside `e2e`.

Versioning rules:

- Tags are `vMAJOR.MINOR.PATCH`. A new game or feature is a minor; a fix or dependency update is a patch.
- `CHANGELOG.md` uses the `branch-hub` format: an `## Unreleased` section and one `## vX.Y.Z` section per release.

## Implementation plan

1. **Dependencies and Node.** Read the Next.js upgrade notes for 16.4 and 16.5, then update `package.json`, the lockfile and `.nvmrc`. Check: format check, lint, build and `npm audit` pass, and the five games open in the browser.
2. **Typecheck.** Add the `typecheck` script and fix any error it reports.
3. **Validation module.** Create `lib/validation.ts` and use it from both server actions. Error messages stay identical.
4. **Unit tests.** Add Vitest, its config with the `@/*` alias, and the three test files.
5. **Local Supabase.** Add `supabase/config.toml`, `db:start` and `db:stop`, with the CLI pinned to `supabase@3.8.0` through `npx`. Start only the services the app needs. Check: a clean start applies the twelve migrations and `games` has the five published rows.
6. **Smoke suite.** Add Playwright and `scripts/e2e.sh`, which does the following:
   1. Reads the local URL and keys with `supabase status`.
   2. Stops with an error if the URL is not `127.0.0.1` or `localhost`.
   3. Builds with those values, which take precedence over `.env.local`.
   4. Runs Playwright against `next start` on port 3100.

   A global setup creates a confirmed test user with the local secret key.

7. **CI workflow.** Add `ci.yml` with the three jobs. Use pinned `ubuntu-26.04`, `contents: read`, a timeout per job and concurrency that cancels old pull request runs. On failure, `e2e` uploads the Playwright report.
8. **CodeQL and release workflows.** Adapt both from `branch-hub`. CodeQL analyses `javascript-typescript` on pull requests, on `main` and weekly. The release workflow runs on a version tag, checks that the commit is on `main` and that the tag matches `package.json`, and publishes the changelog section.
9. **Version.** Set `1.0.0`, write `CHANGELOG.md`, and make the footer in `app/layout.tsx` read the version.
10. **Docs.** Update `CLAUDE.md` and `README.md`.
11. **Pull request and ruleset.** Open the pull request and wait for the three checks. Then create the ruleset with `gh api`, after the user confirms.
12. **Release.** After the user merges and Production is checked, tag `v1.0.0` on `main` and push the tag, after the user confirms.

## Acceptance criteria

- [ ] `npm audit --omit=dev --audit-level=high` exits with 0.
- [ ] `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass on Node 24.
- [ ] `app/actions/auth.ts` and `app/actions/scores.ts` contain no validation regex or limit of their own, and their error messages are unchanged.
- [ ] The unit tests reject `//evil.com`, `/\evil.com` and `https://evil.com` in `safeNext`.
- [ ] The unit tests cover both limits of the password length, the username length and the score range.
- [ ] `npm run db:start` on a clean machine applies `0001`–`0012` without errors and leaves exactly five published games.
- [ ] `npm run test:e2e` passes locally with an `.env.local` that points to Dev, and adds no rows to Dev.
- [ ] `scripts/e2e.sh` exits with an error when the Supabase URL is not local.
- [ ] The smoke suite opens `/`, `/games`, `/hall-of-fame`, `/about`, `/login` and `/signup` with status 200 and no console errors.
- [ ] The smoke suite starts Asteroids, Tetris, Arkanoid, Snake and Frogger, and each one shows `GAME OVER` after END, with no console errors.
- [ ] The smoke suite logs in, saves a Tetris score, sees `SCORE SAVED_`, and finds the test username on `/game/tetris`.
- [ ] A signed-out visitor sees `SIGN IN TO SAVE YOUR SCORE` at GAME OVER.
- [ ] A pull request runs `quality`, `unit` and `e2e` in parallel, and all three pass without any repository secret.
- [ ] A failing unit test, pushed to a temporary branch, turns the `unit` check red.
- [ ] CodeQL completes and its results appear in the Security tab.
- [ ] The `main-protection` ruleset is active, requires a pull request and the three checks, and blocks force pushes and deletion.
- [ ] The footer shows `v1.0.0`, and `2.6.0` no longer appears in `app/`.
- [ ] After the merge, the Production site returns 200 on `/` and `/api/health/supabase`, and a signed-in user can save a score.
- [ ] The tag `v1.0.0` creates a GitHub Release whose notes match the `## v1.0.0` section of `CHANGELOG.md`.

## Decisions

- **Yes (user decision):** split the work, with CI and versions first. The checks then protect the rename and the domain change of spec 30.
- **Yes (user decision):** stay on Vercel and Supabase, later on `arcade-vault.jotaeme.dev`. `branch-hub` and `lab-n8n` already show self-hosting; this project shows a serverless stack with managed Postgres, RLS and OAuth.
- **No:** move to the local server. It would mean replacing or self-hosting Supabase, and the demo would depend on that server.
- **Yes (user decision):** latest compatible dependencies. `eslint-config-next` 16.5.3 requires TypeScript below 6.1, and `eslint-plugin-react` does not declare support for ESLint 10.
- **Yes (user decision):** local Supabase in CI, not the Dev project. It needs no secrets, does not fail when a free project is paused, and proves that the migrations work from zero.
- **Yes (user decision):** the smoke suite covers saving a score, because it crosses auth, the server action, RLS and the name trigger.
- **Yes (user decision):** the first release is `v1.0.0`. The `v2.6.0` in the footer came from the prototype and has no history behind it.
- **Yes (user decision):** CodeQL, release by tag and a ruleset. No Dependabot.
- **Yes (default):** CodeQL is not a required check, as in `branch-hub`. A new query release must not block unrelated work.
- **Yes (user decision, during implementation):** CodeQL ignores `references/`, as ESLint and Prettier do. Its first run on `main` reported `js/xss-through-dom` in a self-extracting design prototype, which is never built or served and only renders its own content.
- **Yes (default):** the administrator can bypass the ruleset, as in `branch-hub`, and no approvals are required because there is one maintainer.
- **Yes (default):** Node 24, the version already used on the development machine. Vitest 5 does not support Node 20 types.
- **Yes (default):** the Supabase CLI runs through a pinned `npx`, not as a dependency, so Vercel does not download it on each build.
- **Yes (default):** one Chromium project. The goal is to detect a broken page or game, not to certify browsers.
- **Yes (user decision, during implementation):** migration `0012` publishes Frogger. It had been published by hand, so a database built only from migrations had four published games. A local seed file would have fixed CI but not a new Production project.
- **No:** a deploy job in GitHub Actions. The Vercel Git integration already deploys `main`.

## Identified risks

| Risk                                                           | Mitigation                                                                                         |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Next 16.5 changes behaviour that the app relies on             | Step 1 reads the upgrade notes and is its own commit; the Vercel preview is checked before merging |
| The smoke suite writes to Dev or Production by mistake         | `scripts/e2e.sh` refuses any URL that is not local                                                 |
| `supabase/config.toml` overwrites hosted auth settings         | Never run `supabase config push`; `CLAUDE.md` and the runbook say so                               |
| Games make the smoke suite flaky                               | Tests end each run with the END button and never depend on gameplay or an exact score              |
| `e2e` is slow because it downloads the Supabase images         | Unneeded services are excluded, and the jobs run in parallel                                       |
| A new advisory blocks an unrelated pull request                | Only high and critical advisories in production dependencies fail; the administrator can bypass    |
| The local Supabase ports are in use on the development machine | Ports are set in `supabase/config.toml` and can be changed there                                   |
| A new required check name leaves every pull request waiting    | A comment in `ci.yml` says that renaming a job means updating the ruleset                          |

## What is **not** in this spec

- Repo rename, domain, README rewrite, license, SEO metadata and availability check (spec 30).
- Changes in `jotaeme-dev` or `PersonalBranding`.
- Dependabot, ESLint 10 or TypeScript 7.
- Engine unit tests, visual regression, or more browsers.
- Automatic Production migrations.

Each one, if it lands, goes in its own spec.
