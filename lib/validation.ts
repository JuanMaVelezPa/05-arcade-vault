// Input rules shared by the server actions. Pure functions on purpose: a
// "use server" file can only export async functions, so they live here to be tested.
// Server actions are reachable by direct POST, so every rule takes `unknown`.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL = 254;

export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 72; // bcrypt limit

// Same rule as scores.player_name and the profiles CHECK constraint
const USERNAME = /^[A-Z0-9_ ]{1,10}$/;

// Same rule as the scores table CHECK constraint; the DB enforces it again
export const MAX_SCORE = 10_000_000;
// Game ids are short slugs; the foreign key still rejects unknown ids
export const MAX_GAME_ID = 64;

export function cleanEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim();
  return email.length <= MAX_EMAIL && EMAIL.test(email) ? email : null;
}

export function validPassword(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length >= MIN_PASSWORD &&
    value.length <= MAX_PASSWORD &&
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /[0-9]/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
}

export function cleanUsername(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const username = value.trim().toUpperCase();
  return USERNAME.test(username) ? username : null;
}

export function validScore(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= MAX_SCORE
  );
}

export function validGameId(value: unknown): value is string {
  return (
    typeof value === "string" && value.length > 0 && value.length <= MAX_GAME_ID
  );
}
