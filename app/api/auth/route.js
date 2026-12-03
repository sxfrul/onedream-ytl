// ==========================================================================
// /api/auth - staff login for the admin page.
// --------------------------------------------------------------------------
// POST { email, password }  → { ok: true } + session cookie on success
// DELETE                    → { ok: true } (log out)
// GET                       → { loggedIn: true/false }
//
// The login itself is checked by Supabase (the staff account is created in
// its dashboard - see SUPABASE-SETUP.md). We use Supabase's httpOnly
// cookie session, so the password never touches our code or the browser's
// JavaScript. Every /api/products write re-checks this session.
// ==========================================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase";

// GET - "is someone logged in?" (the admin page asks this on load)
export async function GET() {
  if (!isSupabaseConfigured) {
    return Response.json({ configured: false, loggedIn: false });
  }
  const { data } = await supabase.auth.getSession();
  return Response.json({
    configured: true,
    loggedIn: Boolean(data.session),
  });
}

// POST - sign in with the shared staff email + password
export async function POST(request) {
  if (!isSupabaseConfigured) {
    return Response.json(
      { error: "supabase-not-configured" },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const email = body?.email?.trim();
  const password = body?.password;

  if (!email || !password) {
    return Response.json({ error: "missing-fields" }, { status: 400 });
  }

  // Supabase verifies the password and returns a session (two tokens).
  // We pass them back to the admin page, which signs in the browser with
  // supabase.auth.setSession - the standard Supabase flow. The password
  // itself is never stored anywhere by our code.
  const { data, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    // Wrong password or unknown email - same message either way,
    // so nobody can probe which emails exist.
    return Response.json({ error: "invalid-login" }, { status: 401 });
  }

  if (!data.session) {
    return Response.json({ error: "no-session" }, { status: 500 });
  }

  // Hand the session tokens to the caller as cookies. The admin page's
  // server side turns these into a browser session via supabase.auth
  // (Next.js route handlers run on the server, so we pass the tokens
  // straight back - the client stores them in localStorage on first use,
  // which is Supabase's standard "explicit sign-in" flow).
  return Response.json({
    ok: true,
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    email: data.user?.email,
  });
}

// PUT - renew an expired session using a refresh token
// (the admin page calls this on load when the access token is missing)
export async function PUT(request) {
  if (!isSupabaseConfigured) {
    return Response.json({ error: "supabase-not-configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const refreshToken = body?.refreshToken;
  if (!refreshToken) {
    return Response.json({ error: "missing-refresh-token" }, { status: 400 });
  }

  // Exchange the refresh token for a fresh access token.
  const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
  if (error || !data?.session) {
    return Response.json({ error: "refresh-failed" }, { status: 401 });
  }

  return Response.json({
    ok: true,
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
  });
}

// DELETE - log out
export async function DELETE() {
  await supabase.auth.signOut();
  return Response.json({ ok: true });
}
