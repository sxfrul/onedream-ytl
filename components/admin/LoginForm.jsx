"use client";

// ==========================================================================
// Staff login form - one shared email + password (created in Supabase).
// --------------------------------------------------------------------------
// FLOW (deliberately simple and robust):
//   1. The form POSTs to our own /api/auth route (same-origin, so no CORS
//      or third-party blockers can interfere).
//   2. The route checks the password with Supabase and returns the
//      session tokens.
//   3. The tokens are passed up to the admin page, which keeps them in
//      React state for the browser session AND saves them to localStorage
//      so staff stay logged in. Every /api/products call sends the token
//      in the Authorization header explicitly - the page never depends on
//      the Supabase client having restored its own session.
// ==========================================================================

import { useState } from "react";
import { useLanguage } from "@/lib/i18n";

export default function LoginForm({ onLogin, notice }) {
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null); // raw message or known key

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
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

      // Hand the tokens to the admin page - it stores + uses them itself.
      onLogin({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        email: data.email,
      });
    } catch (err) {
      // Show the real error (e.g. network blocked) instead of hiding it.
      setError(err?.message || "network-error");
    } finally {
      setBusy(false);
    }
  }

  // Turn known error keys into friendly text; unknown ones show verbatim
  // so login problems are always diagnosable.
  function errorText() {
    if (error === "invalid-login") return t.admin.invalidLogin;
    if (error === "not-configured") return t.admin.notConfigured;
    if (error === "network-error") return t.admin.invalidLogin;
    return `Login error: ${error}`;
  }

  return (
    <div className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <h1 className="admin-login__title">{t.admin.loginTitle}</h1>
        <p className="admin-login__intro">{t.admin.loginIntro}</p>

        {notice && !error && (
          <p className="admin-login__alert" role="status">
            {notice}
          </p>
        )}

        {error && (
          <p className="admin-login__alert" role="alert">
            {errorText()}
          </p>
        )}

        {/* Stacked fields: the shared two-column grid rule is overridden
            for the login card via this modifier (see globals.css) */}
        <div className="admin-form__grid admin-form__grid--stacked">
          <div className="admin-form__field">
            <label htmlFor="login-email">{t.admin.emailLabel}</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="admin-form__field">
            <label htmlFor="login-password">{t.admin.passwordLabel}</label>
            <div className="admin-form__affix admin-form__affix--end">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="admin-form__reveal"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                aria-controls="login-password"
              >
                {showPassword ? t.admin.hidePassword : t.admin.showPassword}
              </button>
            </div>
          </div>
        </div>

        <div className="admin-form__buttons">
          <button
            className="btn btn--primary admin-login__submit"
            type="submit"
            disabled={busy || !email.trim() || !password}
            aria-busy={busy || undefined}
          >
            {busy && <span className="spinner spinner--inline" aria-hidden="true" />}
            {busy ? t.admin.loggingIn : t.admin.loginButton}
          </button>
        </div>
      </form>
    </div>
  );
}
