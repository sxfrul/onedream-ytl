// ==========================================================================
// Supabase client — the single connection to the shop's database.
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

export const supabase = createClient(
  supabaseUrl || "http://localhost:0", // placeholder when unconfigured
  supabaseAnonKey || "placeholder-key"
);
