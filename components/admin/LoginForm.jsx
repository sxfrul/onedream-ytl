"use client";

// ==========================================================================
// Staff login form — one shared email + password (created in Supabase).
// On success the session tokens are stored by Supabase's client, so every
// later /api/products call is automatically recognised as staff.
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
      // Ask our own /api/auth route to verify the password with Supabase.
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "invalid-login");
        return;
      }

      // Sign the browser in with the tokens Supabase issued — from here on,
      // supabase-js attaches the staff session to every request.
      const { error: sessionError } = await supabase.auth.setSession({
        access_token: data.accessToken,
        refresh_token: data.refreshToken,
      });
      if (sessionError) {
        setError("invalid-login");
        return;
      }
      onSuccess();
    } catch {
      setError("invalid-login");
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
            {error === "not-configured" ? t.admin.notConfigured : t.admin.invalidLogin}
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
