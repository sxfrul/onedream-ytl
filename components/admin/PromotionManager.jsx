"use client";

// ==========================================================================
// PromotionManager - the "Promotions" tab of the admin page.
// --------------------------------------------------------------------------
// Staff announce sales themselves: upload a photo, type the title + a
// one-liner (EN + BM), pick a badge, optionally set an end date.
// Reorder with Move up/down, show/hide for seasonal pauses, delete.
//
// The parent (admin page) passes `token` - the same pattern as the
// Banners and Orders tabs.
// ==========================================================================

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { uploadPromotionImage } from "@/lib/products";
import { useTranslate } from "@/lib/useTranslate";

// The badge dropdown: value -> i18n key (same badges the homepage shows)
const BADGE_OPTIONS = [
  { value: "discount", key: "discount" },
  { value: "bundle", key: "bundle" },
  { value: "new", key: "new" },
  { value: "freeshipping", key: "freeshipping" },
];

export default function PromotionManager({ token }) {
  const { t } = useLanguage();

  const [promos, setPromos] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState(null); // null | { mode: "new" } | { promo }
  const [deleting, setDeleting] = useState(null); // null | { promo }
  const [busy, setBusy] = useState(false);

  function authHeaders() {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  const loadPromotions = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await fetch("/api/promotions?admin=1", { headers: authHeaders() });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setPromos(data.promotions);
    } catch {
      setLoadError(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (token) loadPromotions();
  }, [token, loadPromotions]);

  // --- reorder (swap sort_order values with the neighbour) -----------------
  async function move(promo, direction) {
    setBusy(true);
    try {
      const list = [...promos];
      const i = list.findIndex((p) => p.id === promo.id);
      const j = i + direction;
      if (j < 0 || j >= list.length) return;

      for (const u of [
        { id: list[i].id, sort_order: list[j].sort_order },
        { id: list[j].id, sort_order: list[i].sort_order },
      ]) {
        await fetch("/api/promotions", {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify(u),
        });
      }
      await loadPromotions();
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(promo) {
    setBusy(true);
    try {
      await fetch("/api/promotions", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ id: promo.id, is_active: !promo.is_active }),
      });
      await loadPromotions();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    const id = deleting?.promo?.id;
    setDeleting(null);
    if (!id) return;
    await fetch(`/api/promotions?id=${id}`, { method: "DELETE", headers: authHeaders() });
    await loadPromotions();
  }

  return (
    <div>
      <div className="admin-bar">
        <div>
          <h1 className="admin-bar__title">{t.promoAdmin.title}</h1>
          <p className="admin-form__hint">{t.promoAdmin.intro}</p>
        </div>
        <div className="admin-bar__actions">
          <button className="btn btn--primary" type="button" onClick={() => setEditing({ mode: "new" })}>
            {t.promoAdmin.add}
          </button>
        </div>
      </div>

      {loadError && <p className="admin-empty">{t.admin.loadError}</p>}

      {!loadError && promos.length === 0 && (
        <p className="admin-empty">{t.promoAdmin.empty}</p>
      )}

      {promos.length > 0 && (
        <div className="banner-list">
          {promos.map((promo, index) => (
            <div key={promo.id} className="banner-card">
              <div className="banner-card__thumb">
                <Image
                  src={promo.image_url}
                  alt={promo.title_en}
                  width={200}
                  height={113}
                  unoptimized={promo.image_url.startsWith("http")}
                />
              </div>

              <div className="banner-card__info">
                <span className={`pill ${promo.is_active ? "pill--ok" : "pill--hidden"}`}>
                  {promo.is_active ? t.admin.visible : t.admin.hidden}
                </span>
                <span className="banner-card__link">{promo.title_en}</span>
                {promo.ends_at && (
                  <span className="admin-form__hint">{format(t.promotions.endsAt, { date: promo.ends_at })}</span>
                )}
              </div>

              <div className="banner-card__actions">
                <button
                  className="btn btn--outline btn--small"
                  type="button"
                  disabled={busy || index === 0}
                  onClick={() => move(promo, -1)}
                  aria-label={t.promoAdmin.moveUp}
                >
                  ↑
                </button>
                <button
                  className="btn btn--outline btn--small"
                  type="button"
                  disabled={busy || index === promos.length - 1}
                  onClick={() => move(promo, 1)}
                  aria-label={t.promoAdmin.moveDown}
                >
                  ↓
                </button>
                <button className="btn btn--outline btn--small" type="button" disabled={busy} onClick={() => toggleActive(promo)}>
                  {promo.is_active ? t.admin.hidden : t.admin.visible}
                </button>
                <button className="btn btn--outline btn--small" type="button" onClick={() => setEditing({ promo })}>
                  {t.admin.edit}
                </button>
                <button className="btn btn--danger btn--small" type="button" onClick={() => setDeleting({ promo })}>
                  {t.admin.delete}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* add / edit form */}
      {editing && (
        <PromotionForm
          initial={editing.promo || null}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            loadPromotions();
          }}
          authHeaders={authHeaders}
        />
      )}

      {/* delete confirmation */}
      {deleting && (
        <div className="admin-confirm" role="alertdialog" aria-modal="true">
          <div className="admin-confirm__card">
            <p>{t.promoAdmin.deleteConfirm}</p>
            <div className="admin-confirm__buttons">
              <button className="btn btn--outline" type="button" onClick={() => setDeleting(null)}>
                {t.promoAdmin.keep}
              </button>
              <button className="btn btn--danger" type="button" onClick={handleDelete}>
                {t.admin.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// PromotionForm - add or edit one promotion
// ===========================================================================
function PromotionForm({ initial, onCancel, onSaved, authHeaders }) {
  const { t } = useLanguage();

  const [fields, setFields] = useState(() => ({
    title_en: initial?.title_en || "",
    title_bm: initial?.title_bm || "",
    text_en: initial?.text_en || "",
    text_bm: initial?.text_bm || "",
    image_url: initial?.image_url || "",
    badge: initial?.badge || "discount",
    ends_at: initial?.ends_at || "",
    is_active: initial ? initial.is_active : true,
  }));

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  // AI translation (EN -> BM) for the title + description fields
  const { translating, translate } = useTranslate();

  function set(key, value) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadPromotionImage(file);
      set("image_url", url);
    } catch {
      setError(t.admin.errSave);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!fields.title_en.trim()) return setError(t.promoAdmin.errTitle);
    if (!fields.image_url.trim()) return setError(t.promoAdmin.errImage);

    const payload = {
      title_en: fields.title_en.trim(),
      title_bm: fields.title_bm.trim(),
      text_en: fields.text_en.trim(),
      text_bm: fields.text_bm.trim(),
      image_url: fields.image_url.trim(),
      badge: fields.badge,
      // empty date string -> null ("while stocks last")
      ends_at: fields.ends_at ? fields.ends_at : null,
      is_active: fields.is_active,
    };

    setBusy(true);
    try {
      const isUpdate = initial?.id;
      const res = await fetch("/api/promotions", {
        method: isUpdate ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(isUpdate ? { ...payload, id: initial.id } : payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "save-failed");
      }
      onSaved();
    } catch {
      setError(t.admin.errSave);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-form" role="dialog" aria-modal="true" aria-label={initial ? t.promoAdmin.formTitleEdit : t.promoAdmin.formTitleNew}>
      <form className="admin-form__panel" onSubmit={handleSubmit}>
        <h2 className="admin-form__title">
          {initial ? t.promoAdmin.formTitleEdit : t.promoAdmin.formTitleNew}
        </h2>

        {error && <p className="admin-form__error" role="alert">{error}</p>}

        <div className="admin-form__grid">
          {/* title EN + BM */}
          <div className="admin-form__field">
            <label htmlFor="pr-title-en">{t.promoAdmin.fieldTitleEn} *</label>
            <input id="pr-title-en" type="text" value={fields.title_en} onChange={(e) => set("title_en", e.target.value)} required />
          </div>
          <div className="admin-form__field">
            <label htmlFor="pr-title-bm">
              {t.promoAdmin.fieldTitleBm}
              {/* One-tap AI translation of the English title */}
              <button
                type="button"
                className="translate-btn"
                disabled={translating || !fields.title_en.trim()}
                onClick={async () => {
                  const bm = await translate(fields.title_en);
                  if (bm) set("title_bm", bm);
                }}
              >
                {translating ? t.admin.translating : "✦ " + t.admin.translateToBm}
              </button>
            </label>
            <input id="pr-title-bm" type="text" value={fields.title_bm} onChange={(e) => set("title_bm", e.target.value)} />
          </div>

          {/* description EN + BM */}
          <div className="admin-form__field">
            <label htmlFor="pr-text-en">{t.promoAdmin.fieldTextEn}</label>
            <textarea id="pr-text-en" rows={2} value={fields.text_en} onChange={(e) => set("text_en", e.target.value)} />
          </div>
          <div className="admin-form__field">
            <label htmlFor="pr-text-bm">
              {t.promoAdmin.fieldTextBm}
              {/* One-tap AI translation of the English description */}
              <button
                type="button"
                className="translate-btn"
                disabled={translating || !fields.text_en.trim()}
                onClick={async () => {
                  const bm = await translate(fields.text_en);
                  if (bm) set("text_bm", bm);
                }}
              >
                {translating ? t.admin.translating : "✦ " + t.admin.translateToBm}
              </button>
            </label>
            <textarea id="pr-text-bm" rows={2} value={fields.text_bm} onChange={(e) => set("text_bm", e.target.value)} />
          </div>

          {/* photo upload */}
          <div className="admin-form__field admin-form__grid--wide">
            <label htmlFor="pr-image">{t.promoAdmin.fieldImage} *</label>
            <div className="admin-form__upload">
              {fields.image_url ? (
                <div className="banner-form__preview">
                  <Image
                    src={fields.image_url}
                    alt={t.promoAdmin.fieldImage}
                    width={320}
                    height={180}
                    unoptimized={fields.image_url.startsWith("http")}
                  />
                </div>
              ) : null}
              <input id="pr-image-upload" type="file" accept="image/*" onChange={handleFile} disabled={uploading} />
              <label htmlFor="pr-image-upload" className="admin-form__hint">{t.promoAdmin.fieldImageHint}</label>
            </div>
          </div>

          {/* badge + end date */}
          <div className="admin-form__field">
            <label htmlFor="pr-badge">{t.promoAdmin.fieldBadge}</label>
            <select id="pr-badge" value={fields.badge} onChange={(e) => set("badge", e.target.value)}>
              {BADGE_OPTIONS.map((b) => (
                <option key={b.value} value={b.value}>
                  {t.promotions.badges[b.key]}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-form__field">
            <label htmlFor="pr-ends">{t.promoAdmin.fieldEndsAt}</label>
            <input id="pr-ends" type="date" value={fields.ends_at} onChange={(e) => set("ends_at", e.target.value)} />
            <p className="admin-form__hint">{t.promoAdmin.fieldEndsAtHint}</p>
          </div>

          {/* active toggle */}
          <label className="admin-form__check">
            <input type="checkbox" checked={fields.is_active} onChange={(e) => set("is_active", e.target.checked)} />
            {t.promoAdmin.fieldActive}
          </label>
        </div>

        <div className="admin-form__buttons">
          <button className="btn btn--outline" type="button" onClick={onCancel} disabled={busy}>
            {t.promoAdmin.cancel}
          </button>
          <button className="btn btn--primary" type="submit" disabled={busy || uploading}>
            {t.promoAdmin.save}
          </button>
        </div>
      </form>
    </div>
  );
}
