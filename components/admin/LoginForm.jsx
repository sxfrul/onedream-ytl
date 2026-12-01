"use client";

// ==========================================================================
// Staff login form — one shared email + password (created in Supabase).
// --------------------------------------------------------------------------
// We call supabase.auth.signInWithPassword DIRECTLY here. That single call
// verifies the password with Supabase AND stores the session in the
// browser in one atomic step — no race between "tokens arrive" and
// "session saved". The /api/auth route remains for logout/session checks;
// writes go through /api/products which re-verifies the token server-side.
// ==========================================================================

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/i18n";

export default function LoginForm({ onSuccess }) {
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null); // "invalid-login" | "not-configured" | null

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        // Show the raw error text while debugging the login; the friendly
        // message is used for the two known cases.
        setError(signInError.message || "invalid-login");
        return;
      }

      if (!data.session) {
        // Staff account exists but isn't confirmed in Supabase yet.
        setError("not-confirmed");
        return;
      }

      onSuccess();
    } catch (err) {
      // Network/unknown errors: show what actually happened instead of a
      // generic message, so problems are diagnosable.
      setError(err?.message || "invalid-login");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <h1 className="admin-login__title">{t.admin.loginTitle}</h1>
        <p className="admin-login__intro">{t.admin.loginIntro}</p>

        {error && (
          <p className="admin-login__alert" role="alert">
            {/* Known errors get friendly text; unknown ones show verbatim
                so any login problem is diagnosable at a glance. */}
            {error === "invalid-login"
              ? t.admin.invalidLogin
              : error === "not-confirmed"
                ? t.admin.notConfirmed
                : error === "not-configured"
                  ? t.admin.notConfigured
                  : `Login error: ${error}`}
          </p>
        )}

        <div className="admin-form__grid">
          <div className="admin-form__field">
            <label htmlFor="login-email">{t.admin.emailLabel}</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="admin-form__field">
            <label htmlFor="login-password">{t.admin.passwordLabel}</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="admin-form__buttons">
          <button className="btn btn--primary" type="submit" disabled={busy}>
            {busy ? t.admin.loggingIn : t.admin.loginButton}
          </button>
        </div>
      </form>
    </div>
  );
}
