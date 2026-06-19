import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;

// All database access happens server-side (API routes + server components), so
// the key is never shipped to the browser. Prefer a service-role key when one
// is provided (it bypasses RLS, mirroring the original "only the server touches
// the DB" model); otherwise fall back to the anon key, which works out of the
// box against the permissive policies on the `dental` schema.
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase credentials. Set SUPABASE_URL and SUPABASE_ANON_KEY " +
      "(or SUPABASE_SERVICE_ROLE_KEY) in your environment.",
  );
}

// This app lives in its own `dental` schema inside a shared Supabase project,
// keeping its tables fully namespaced away from anything else in the database.
export const supabase = createClient(supabaseUrl, supabaseKey, {
  db: { schema: "dental" },
  auth: { persistSession: false, autoRefreshToken: false },
});
