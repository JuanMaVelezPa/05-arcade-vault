# Changelog

All notable changes to Arcade Vault are documented here. Versions are `vMAJOR.MINOR.PATCH`: a new game or feature is a minor, and a fix or dependency update is a patch.

## Unreleased

## v1.1.0

**A new home at [arcade-vault.jotaeme.dev](https://arcade-vault.jotaeme.dev).** The old address redirects there. Browsers store the session and the sound and skin preferences per address, so you need to sign in and choose them again once.

- **Share images:** a link to the site or to a game now shows a card with its title and colour.
- **Search engines:** every public page has its own title, description and canonical URL, and there is a sitemap. Account pages and the player stay out of search results.
- **Top players:** when nobody has played in the last 24 hours, the home page shows the best players of all time instead of an empty list.
- **Fix:** a long Google or GitHub name is cut at a complete word (`JUAN`, not `JUAN MANUE`). Migration `0013` also corrects existing names.
- **Fix:** the home page says `1 RUN SAVED` in the singular, and the values of each score row no longer join when copied.
- **Repository:** MIT license, a new README with screenshots, and a weekly check that the site and its database respond.

## v1.0.0

**First tagged release.** An online arcade with retro canvas games and a leaderboard per game.

- **Five games:** Asteroids, Tetris, Arkanoid, Snake and Frogger, each with sound and three skins (neon, classic and retro).
- **Play anywhere:** keyboard on desktop, and an on-screen touch pad on mobile, in portrait and landscape.
- **Accounts:** email and password, Google or GitHub, with password reset. Playing is open to everyone; saving a score needs an account.
- **Leaderboards:** top scores per game, a Hall of Fame, and live activity and stats on the home page.
- **Security:** row level security on every table, scores tied to the signed-in account, and security headers on every route.
- **Contact form** on the About page.
- **Quality:** every pull request runs format, lint, type and vulnerability checks, unit tests, and a Playwright smoke suite against a local Supabase built from the migrations. CodeQL analyses the code.
- **Stack:** Next.js 16.5, React 19.3 and Node 24, with 0 known vulnerabilities in production dependencies.
- **Fix:** migration `0012` publishes Frogger, so a database built only from the migrations has all five games.
