# Changelog

All notable changes to Arcade Vault are documented here. Versions are `vMAJOR.MINOR.PATCH`: a new game or feature is a minor, and a fix or dependency update is a patch.

## Unreleased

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
