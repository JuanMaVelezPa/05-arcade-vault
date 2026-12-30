import { createClient } from "@supabase/supabase-js";

// Creates one confirmed user per run, so the tests need no email and no OAuth.
// The tests read it from the environment, which the workers inherit.
export default async function globalSetup() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.E2E_SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    throw new Error("Run the suite with `npm run test:e2e`");
  }

  const id = Date.now().toString(36).toUpperCase().slice(-7);
  const username = `E2E${id}`; // 10 characters, the username limit
  const email = `${username.toLowerCase()}@example.com`;
  const password = `Aa1!${crypto.randomUUID()}`;

  const admin = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username },
  });
  if (error) throw error;

  process.env.E2E_EMAIL = email;
  process.env.E2E_PASSWORD = password;
  process.env.E2E_USERNAME = username;
}
