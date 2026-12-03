// ==========================================================================
// Supabase client - the single connection to the shop's database.
// --------------------------------------------------------------------------
// The two values come from .env.local (copied from .env.local.example).
// They are safe to use in the browser BECAUSE the schema.sql security
// rules only allow writes from signed-in staff.
// ==========================================================================

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Friendly error instead of a crash if someone forgets the .env.local step.
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "[beauteeq] Supabase is not configured. Copy .env.local.example to " +
      ".env.local and fill in your project URL + anon key " +
      "(see SUPABASE-SETUP.md). The site will show sample data for now."
  );
}

// A "fake" client is returned when unconfigured, so the site keeps working
// (in demo mode with sample data) instead of crashing.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Notes on the auth options:
//   persistSession - remember the staff login in the browser, so they stay
//                    signed in on their phones between visits.
//   autoRefreshToken - the client refreshes the session in the background
//                    before it expires (sessions last 1 hour by default).
//   storageKey - pinned explicitly, so login (setSession) and page loads
//                (getSession) always look in the same place, even if the
//                library changes how it derives the key.
export const SUPABASE_STORAGE_KEY = "beauteeq-auth";

export const supabase = createClient(
  supabaseUrl || "http://localhost:0", // placeholder when unconfigured
  supabaseAnonKey || "placeholder-key",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      storageKey: "beauteeq-auth",
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
    },
  }
);
