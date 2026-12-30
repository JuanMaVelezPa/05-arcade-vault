# Arcade Vault

Play retro games online and compete for the highest score.

## Spec-driven development

Features follow `/spec` and `/spec-impl`, from [Klerith/fernando-skills](https://github.com/Klerith/fernando-skills):

```bash
npx skills@latest add Klerith/fernando-skills
```

## Commands

```bash
npm run dev           # start dev server (Next.js, Turbopack)
npm run build         # production build
npm run start         # run production build
npm run lint          # ESLint
npm run format:check  # Prettier
npm run typecheck     # TypeScript
npm test              # unit tests (Vitest)
```

Needs Node 24 (`nvm use`).

## Smoke tests

Playwright runs against a local Supabase, never against a hosted project. Needs Docker, and Chromium the first time:

```bash
npx playwright install chromium

npm run db:start   # local database, built from the migrations
npm run test:e2e   # build the app and run the suite
npm run db:stop    # stop it and delete its data
```

## Releases

Versions are listed in [CHANGELOG.md](CHANGELOG.md). Pushing a `vX.Y.Z` tag on `main` publishes the GitHub Release.

## Test on a phone (WSL + localtunnel)

1. Start the dev server:

   ```bash
   npm run dev
   ```

2. In a new terminal, open a public tunnel and copy the URL it prints (like `https://xxxx-xxxx.loca.lt`):

   ```bash
   npx localtunnel --port 3000
   ```
