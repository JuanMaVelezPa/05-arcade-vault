#!/usr/bin/env bash
# Smoke suite against the local Supabase stack. Used on a laptop and in CI.
# Extra arguments go to Playwright: npm run test:e2e -- e2e/score.spec.ts
set -euo pipefail
cd "$(dirname "$0")/.."

if ! status=$(npx --yes supabase@3.8.0 status -o env 2>/dev/null); then
  echo "Local Supabase is not running. Start it with: npm run db:start" >&2
  exit 1
fi

read_value() { sed -n "s/^$1=\"\(.*\)\"\$/\1/p" <<<"$status"; }
url=$(read_value API_URL)
publishable_key=$(read_value PUBLISHABLE_KEY)
secret_key=$(read_value SECRET_KEY)

# The suite creates users and scores: never let it touch Dev or Production
if [[ ! $url =~ ^http://(127\.0\.0\.1|localhost):[0-9]+/?$ ]]; then
  echo "Refusing to run: '$url' is not a local Supabase URL" >&2
  exit 1
fi
if [[ -z $publishable_key || -z $secret_key ]]; then
  echo "supabase status did not return the local keys" >&2
  exit 1
fi

# Real environment variables win over .env.local
export NEXT_PUBLIC_SUPABASE_URL=$url
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$publishable_key

npm run build
# Only the test setup gets the secret key; the app build above never sees it
E2E_SUPABASE_SECRET_KEY=$secret_key npx playwright test "$@"
