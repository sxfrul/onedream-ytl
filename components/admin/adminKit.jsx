"use client";

// ==========================================================================
// adminKit - small shared building blocks for every admin tab.
// --------------------------------------------------------------------------
//   AdminProvider / useAdmin  - authenticated fetch (auto-refreshes an
//                               expired session once) + toast messages
//   Field                     - label, required/optional marker, hint and
//                               inline error, wired up for screen readers
//   ImagePicker               - photo tile with type/size checks + upload state
//   useModal                  - Esc to close, scroll lock, focus first field,
//                               "discard changes?" guard
//   ConfirmDialog, ListSkeleton, input sanitizers
// ==========================================================================

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";

// --------------------------------------------------------------------------
// Session + API
// --------------------------------------------------------------------------

export const TOKEN_KEY = "beauteeq-admin-token";
export const REFRESH_KEY = "beauteeq-admin-refresh";

/** Swap a refresh token for a new session. Returns the access token or null. */
export async function refreshSession() {
  let refreshToken = null;
  try {
    refreshToken = localStorage.getItem(REFRESH_KEY);
  } catch {}
  if (!refreshToken) return null;
  try {
    const res = await fetch("/api/auth", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    const data = await res.json();
    if (!data.ok) return null;
    localStorage.setItem(TOKEN_KEY, data.accessToken);
    if (data.refreshToken) localStorage.setItem(REFRESH_KEY, data.refreshToken);
    return data.accessToken;
  } catch {
    return null;
  }
}

const AdminContext = createContext(null);

export function AdminProvider({ token, onTokenChange, onSessionExpired, children }) {
  const tokenRef = useRef(token);
  tokenRef.current = token;
  // Several requests can hit a 401 at once - share a single refresh.
  const refreshing = useRef(null);

  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, kind = "ok") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((list) => [...list.slice(-2), { id, message, kind }]);
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3000);
  }, []);

  /**
   * fetch() with the staff token. On 401 it refreshes the session once and
   * retries; if that fails the page goes back to the login screen.
   * Resolves with the parsed JSON body; throws Error(code) on failure.
   */
  const api = useCallback(
    async (path, { method = "GET", body } = {}) => {
      const run = (tok) =>
        fetch(path, {
          method,
          headers: {
            ...(body ? { "Content-Type": "application/json" } : {}),
            ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
          },
          body: body ? JSON.stringify(body) : undefined,
        });

      let res = await run(tokenRef.current);
      if (res.status === 401) {
        if (!refreshing.current) {
          refreshing.current = refreshSession().finally(() => {
            setTimeout(() => (refreshing.current = null), 0);
          });
        }
        const fresh = await refreshing.current;
        if (!fresh) {
          onSessionExpired();
          throw new Error("session-expired");
        }
        tokenRef.current = fresh;
        onTokenChange(fresh);
        res = await run(fresh);
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `http-${res.status}`);
      return data;
    },
    [onSessionExpired, onTokenChange]
  );

  return (
    <AdminContext.Provider value={{ api, toast }}>
      {children}
      <div className="admin-toasts" aria-live="polite" aria-atomic="false">
        {toasts.map((x) => (
          <div key={x.id} className={`admin-toast admin-toast--${x.kind}`} role={x.kind === "error" ? "alert" : "status"}>
            {x.message}
          </div>
        ))}
      </div>
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}

// --------------------------------------------------------------------------
// Form field with label, marker, hint and inline error
// --------------------------------------------------------------------------

/**
 * <Field id="pf-name" label="Product name" required error={...} hint={...}>
 *   {(aria) => <input id="pf-name" {...aria} />}
 * </Field>
 * The child render function receives aria-invalid / aria-describedby /
 * aria-required so the input is announced correctly.
 */
export function Field({ id, label, required, error, hint, counter, wide, children }) {
  const { t } = useLanguage();
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const aria = {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [errId, hintId].filter(Boolean).join(" ") || undefined,
    "aria-required": required || undefined,
  };
  return (
    <div className={`admin-form__field ${wide ? "admin-form__grid--wide" : ""} ${error ? "admin-form__field--error" : ""}`}>
      <div className="admin-form__label-row">
        <label htmlFor={id}>
          {label}
          {required ? (
            <span className="admin-form__req" aria-hidden="true"> *</span>
          ) : (
            <span className="admin-form__opt"> ({t.admin.optional})</span>
          )}
        </label>
        {counter}
      </div>
      {children(aria)}
      {error && (
        <p id={errId} className="admin-form__field-error">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="admin-form__hint">
          {hint}
        </p>
      )}
    </div>
  );
}

/** "12 / 600" counter that turns amber near the limit. */
export function CharCounter({ value, max }) {
  const len = String(value || "").length;
  return (
    <span className={`admin-form__counter ${len > max * 0.9 ? "admin-form__counter--near" : ""}`} aria-hidden="true">
      {len}/{max}
    </span>
  );
}

// --------------------------------------------------------------------------
// Input gating helpers
// --------------------------------------------------------------------------

/** Money: digits + one dot, at most 2 decimals, at most 7 whole digits. */
export function sanitizeMoney(raw) {
  let v = String(raw).replace(/[^\d.]/g, "");
  const dot = v.indexOf(".");
  if (dot !== -1) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, "").slice(0, 2);
  const [whole, dec] = v.split(".");
  return dec !== undefined ? `${whole.slice(0, 7)}.${dec}` : whole.slice(0, 7);
}

/** Whole numbers only, at most 6 digits. */
export function sanitizeInt(raw) {
  return String(raw).replace(/\D/g, "").slice(0, 6);
}

/** Today as YYYY-MM-DD in the staff's local time (for date inputs' min). */
export function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// --------------------------------------------------------------------------
// Image picker (shared by product, banner and promotion forms)
// --------------------------------------------------------------------------

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ImagePicker({ id, value, onChange, upload, onUploadingChange, wide, badge, label, required, error, hint }) {
  const { t } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState(null);
  const inputRef = useRef(null);
  const shownError = localError || error;

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // picking the same file again still fires onChange
    if (!file) return;
    setLocalError(null);
    if (!IMAGE_TYPES.includes(file.type)) return setLocalError(t.admin.errImageType);
    if (file.size > MAX_IMAGE_BYTES) return setLocalError(t.admin.errImageSize);
    setUploading(true);
    try {
      onChange(await upload(file));
    } catch {
      setLocalError(t.admin.errUpload);
    } finally {
      setUploading(false);
    }
  }

  // Let the parent gate its Save button while an upload is running.
  const reportUploading = useRef(onUploadingChange);
  reportUploading.current = onUploadingChange;
  useEffect(() => {
    reportUploading.current?.(uploading);
  }, [uploading]);

  return (
    <div className={`image-picker ${shownError ? "image-picker--error" : ""}`} data-uploading={uploading || undefined}>
      {label && (
        <h3 className="admin-card__title" id={`${id}-label`}>
          {label}
          {required ? (
            <span className="admin-form__req" aria-hidden="true"> *</span>
          ) : (
            <span className="admin-form__opt"> ({t.admin.optional})</span>
          )}
        </h3>
      )}
      {value ? (
        <div className={`admin-card__cover ${wide ? "admin-card__cover--wide" : ""}`}>
          <Image
            className="admin-card__cover-img"
            src={value}
            alt=""
            width={520}
            height={wide ? 293 : 520}
            unoptimized={value.startsWith("http")}
          />
          {badge && <span className="admin-card__cover-badge">{badge}</span>}
          {uploading && <span className="image-picker__overlay"><span className="spinner" />{t.admin.uploading}</span>}
        </div>
      ) : (
        <button
          type="button"
          className={`admin-card__add-tile ${wide ? "admin-card__add-tile--banner" : ""}`}
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          aria-describedby={`${id}-help`}
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-invalid={shownError ? true : undefined}
        >
          {uploading ? (
            <span className="image-picker__busy"><span className="spinner" />{t.admin.uploading}</span>
          ) : (
            <span className="image-picker__empty">
              <span className="image-picker__plus" aria-hidden="true">+</span>
              {t.admin.fieldImageUpload}
            </span>
          )}
        </button>
      )}
      {value && (
        <div className="image-picker__actions">
          <button type="button" className="admin-card__replace" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {t.admin.replacePhoto}
          </button>
          {!required && (
            <button type="button" className="admin-card__replace admin-card__replace--ghost" onClick={() => onChange("")} disabled={uploading}>
              {t.admin.removePhoto}
            </button>
          )}
        </div>
      )}
      <input
        ref={inputRef}
        id={id}
        className="visually-hidden"
        type="file"
        accept={IMAGE_TYPES.join(",")}
        onChange={handleFile}
        disabled={uploading}
        tabIndex={-1}
      />
      <p id={`${id}-help`} className={shownError ? "admin-form__field-error" : "admin-form__hint"} role={shownError ? "alert" : undefined}>
        {shownError || hint || t.admin.photoHint}
      </p>
    </div>
  );
}

// --------------------------------------------------------------------------
// Modal behaviour
// --------------------------------------------------------------------------

/**
 * Esc closes, the page behind doesn't scroll, the first field gets focus,
 * and closing with unsaved changes asks first. Returns { panelRef,
 * requestClose, confirmingDiscard, discard, keepEditing }.
 */
export function useModal({ onClose, dirty, busy }) {
  const panelRef = useRef(null);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const state = useRef({ dirty, busy, onClose });
  state.current = { dirty, busy, onClose };

  const requestClose = useCallback(() => {
    if (state.current.busy) return;
    if (state.current.dirty) setConfirmingDiscard(true);
    else state.current.onClose();
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panelRef.current?.querySelector("input:not([type=file]):not([type=checkbox]):not([disabled]), textarea, select");
    first?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [requestClose]);

  return {
    panelRef,
    requestClose,
    confirmingDiscard,
    discard: () => state.current.onClose(),
    keepEditing: () => setConfirmingDiscard(false),
  };
}

/** Move focus to the first invalid field after a failed submit. */
export function focusFirstError(root) {
  const el = root?.querySelector("[aria-invalid='true']");
  if (el) {
    el.focus();
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

// --------------------------------------------------------------------------
// Confirm dialog with a busy state
// --------------------------------------------------------------------------

export function ConfirmDialog({ message, confirmLabel, cancelLabel, busyLabel, busy, danger = true, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && !busy && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  return (
    <div className="admin-confirm" role="alertdialog" aria-modal="true" aria-label={message} onClick={(e) => e.target === e.currentTarget && !busy && onCancel()}>
      <div className="admin-confirm__card">
        <p>{message}</p>
        <div className="admin-confirm__buttons">
          <button ref={cancelRef} className="btn btn--outline" type="button" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button className={`btn ${danger ? "btn--danger" : "btn--primary"}`} type="button" onClick={onConfirm} disabled={busy} aria-busy={busy || undefined}>
            {busy ? (
              <>
                <span className="spinner spinner--inline" aria-hidden="true" /> {busyLabel}
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Save button: spinner + label while busy. */
export function SubmitButton({ busy, busyLabel, label, disabled }) {
  return (
    <button className="btn btn--primary" type="submit" disabled={busy || disabled} aria-busy={busy || undefined}>
      {busy ? (
        <>
          <span className="spinner spinner--inline" aria-hidden="true" /> {busyLabel}
        </>
      ) : (
        label
      )}
    </button>
  );
}

// --------------------------------------------------------------------------
// Loading placeholders
// --------------------------------------------------------------------------

export function ListSkeleton({ rows = 4, variant = "row" }) {
  const { t } = useLanguage();
  return (
    <div className={`skeleton-list skeleton-list--${variant}`} role="status" aria-label={t.admin.loading}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-item">
          <span className="skeleton skeleton--thumb" />
          <span className="skeleton-item__lines">
            <span className="skeleton skeleton--line" />
            <span className="skeleton skeleton--line skeleton--short" />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Error box with a retry button (used by every list). */
export function LoadError({ onRetry }) {
  const { t } = useLanguage();
  return (
    <div className="admin-empty" role="alert">
      <p>{t.admin.loadError}</p>
      <button className="btn btn--primary" type="button" onClick={onRetry} style={{ marginTop: "1rem" }}>
        {t.admin.retry}
      </button>
    </div>
  );
}

export { format };
