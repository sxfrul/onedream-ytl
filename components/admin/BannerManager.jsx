"use client";

// ==========================================================================
// BannerManager - the "Banners" tab of the admin page.
// --------------------------------------------------------------------------
// Staff use it to control the big photos at the top of the homepage:
//   * upload a photo (seasonal: Raya, Gawai, everyday)
//   * pick where the banner goes when tapped
//   * reorder with Move up / Move down buttons
//   * show/hide without deleting (seasonal banners come back next year)
//
// The parent (admin page) passes `token` for authenticated API calls.
// ==========================================================================

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { uploadBannerImage } from "@/lib/products";
import TableSkeleton from "@/components/admin/TableSkeleton";

// The link dropdown: value → URL. "custom" reveals a free-text field.
const LINK_PRESETS = [
  { value: "/makeup", key: "makeup" },
  { value: "/skincare", key: "skincare" },
  { value: "/fragrance", key: "fragrance" },
  { value: "/bags", key: "bags" },
  { value: "/#promotions", key: "promotions" },
  { value: "/tryon", key: "tryon" },
  { value: "/", key: "home" },
];

// Does a saved link match one of the presets? (For the edit form.)
function presetFor(link) {
  const hit = LINK_PRESETS.find((p) => p.value === link);
  return hit ? hit.value : "custom";
}

export default function BannerManager({ token }) {
  const { t } = useLanguage();

  const [banners, setBanners] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true); // true until the first load finishes
  const [editing, setEditing] = useState(null); // null | { banner } | { mode: "new" }
  const [deleting, setDeleting] = useState(null); // null | { banner }
  const [busy, setBusy] = useState(false); // reorder buttons

  function authHeaders() {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // --- load the full list ----------------------------------------------------
  const loadBanners = useCallback(async () => {
    setLoadError(false);
    setLoading(true);
    try {
      const res = await fetch("/api/banners?admin=1", { headers: authHeaders() });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setBanners(data.banners);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (token) loadBanners();
  }, [token, loadBanners]);

  // --- reorder: swap this banner's sort value with its neighbour -----------
  async function move(banner, direction) {
    setBusy(true);
    try {
      // Find the neighbour in the CURRENT order
      const list = [...banners];
      const i = list.findIndex((b) => b.id === banner.id);
      const j = i + direction; // -1 = up, +1 = down
      if (j < 0 || j >= list.length) return;

      // Swap their sort_order values (both rows, in one batch)
      const updates = [
        { id: list[i].id, sort_order: list[j].sort_order },
        { id: list[j].id, sort_order: list[i].sort_order },
      ];
      for (const u of updates) {
        await fetch("/api/banners", {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify(u),
        });
      }
      await loadBanners();
    } finally {
      setBusy(false);
    }
  }

  // --- toggle show/hide --------------------------------------------------------
  async function toggleActive(banner) {
    setBusy(true);
    try {
      await fetch("/api/banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ id: banner.id, is_active: !banner.is_active }),
      });
      await loadBanners();
    } finally {
      setBusy(false);
    }
  }

  // --- delete ----------------------------------------------------------------
  async function handleDelete() {
    const id = deleting?.banner?.id;
    setDeleting(null);
    if (!id) return;
    await fetch(`/api/banners?id=${id}`, { method: "DELETE", headers: authHeaders() });
    await loadBanners();
  }

  return (
    <div>
      {/* Matches the Products tab: action button first, no section title */}
      <div className="admin-bar">
        <div className="admin-bar__actions">
          <button className="btn btn--primary" type="button" onClick={() => setEditing({ mode: "new" })}>
            {t.banners.addBanner}
          </button>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : loadError && <p className="admin-empty">{t.admin.loadError}</p>}

      {!loading && !loadError && banners.length === 0 && (
        <p className="admin-empty">{t.banners.empty}</p>
      )}

      {!loading && banners.length > 0 && (
        <div className="banner-list">
          {banners.map((banner, index) => (
            <div key={banner.id} className="banner-card">
              <div className="banner-card__thumb">
                <Image
                  src={banner.image_url}
                  alt={banner.alt_en || "banner"}
                  width={200}
                  height={113}
                  unoptimized={banner.image_url.startsWith("http")}
                />
              </div>

              <div className="banner-card__info">
                <span className={`pill ${banner.is_active ? "pill--ok" : "pill--hidden"}`}>
                  {banner.is_active ? t.admin.visible : t.admin.hidden}
                </span>
                <span className="banner-card__link">{banner.link_url}</span>
              </div>

              <div className="banner-card__actions">
                <button
                  className="btn btn--outline btn--small"
                  type="button"
                  disabled={busy || index === 0}
                  onClick={() => move(banner, -1)}
                  aria-label={t.banners.moveUp}
                >
                  ↑
                </button>
                <button
                  className="btn btn--outline btn--small"
                  type="button"
                  disabled={busy || index === banners.length - 1}
                  onClick={() => move(banner, 1)}
                  aria-label={t.banners.moveDown}
                >
                  ↓
                </button>
                <button className="btn btn--outline btn--small" type="button" disabled={busy} onClick={() => toggleActive(banner)}>
                  {banner.is_active ? t.admin.hidden : t.admin.visible}
                </button>
                <button className="btn btn--outline btn--small" type="button" onClick={() => setEditing({ banner })}>
                  {t.admin.edit}
                </button>
                <button className="btn btn--danger btn--small" type="button" onClick={() => setDeleting({ banner })}>
                  {t.admin.delete}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* add / edit form */}
      {editing && (
        <BannerForm
          initial={editing.banner || null}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            loadBanners();
          }}
          authHeaders={authHeaders}
        />
      )}

      {/* delete confirmation */}
      {deleting && (
        <div className="admin-confirm" role="alertdialog" aria-modal="true">
          <div className="admin-confirm__card">
            <p>{t.banners.deleteConfirm}</p>
            <div className="admin-confirm__buttons">
              <button className="btn btn--outline" type="button" onClick={() => setDeleting(null)}>
                {t.banners.cancel}
              </button>
              <button className="btn btn--danger" type="button" onClick={handleDelete}>
                {t.admin.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// BannerForm - add or edit one banner (photo + link + active toggle)
// ===========================================================================
function BannerForm({ initial, onCancel, onSaved, authHeaders }) {
  const { t } = useLanguage();

  const [imageUrl, setImageUrl] = useState(initial?.image_url || "");
  const [link, setLink] = useState(initial ? presetFor(initial.link_url) : "/makeup");
  const [customLink, setCustomLink] = useState(
    initial && presetFor(initial.link_url) === "custom" ? initial.link_url : ""
  );
  const [active, setActive] = useState(initial ? initial.is_active : true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadBannerImage(file);
      setImageUrl(url);
    } catch {
      setError(t.admin.errSave);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!imageUrl.trim()) return setError(t.banners.errImage);

    const finalLink =
      link === "custom" ? customLink.trim() : link;
    if (!finalLink) return setError(t.banners.errLink);

    const payload = {
      image_url: imageUrl.trim(),
      link_url: finalLink,
      is_active: active,
      // Screen-reader text: describe where it goes; simple and honest.
      alt_en: `Banner linking to ${finalLink}`,
      alt_bm: `Banner ke ${finalLink}`,
    };

    setBusy(true);
    try {
      const isUpdate = initial?.id;
      const res = await fetch("/api/banners", {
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
    <div className="admin-form" role="dialog" aria-modal="true" aria-label={initial ? t.banners.formTitleEdit : t.banners.formTitleNew}>
      <form className="admin-form__panel admin-form__panel--split" onSubmit={handleSubmit}>
        {/* ---------------- Left column: photo + visibility ---------------- */}
        <div className="admin-form__side">
          {/* Photo card: big cover preview + dashed "+" tile */}
          <section className="admin-card">
            <div className="admin-card__gallery">
              {imageUrl ? (
                <>
                  <div className="admin-card__cover admin-card__cover--wide">
                    <Image
                      className="admin-card__cover-img admin-card__cover-img--banner"
                      src={imageUrl}
                      alt={t.banners.fieldImage}
                      width={520}
                      height={293}
                      unoptimized={imageUrl.startsWith("http")}
                    />
                    <span className="admin-card__cover-badge">{t.banners.coverBadge}</span>
                  </div>
                  <button
                    type="button"
                    className="admin-card__replace"
                    onClick={() => document.getElementById("bf-image-upload")?.click()}
                    disabled={uploading}
                  >
                    {t.banners.fieldImageHint}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="admin-card__add-tile admin-card__add-tile--banner"
                  onClick={() => document.getElementById("bf-image-upload")?.click()}
                  disabled={uploading}
                  aria-label={t.banners.fieldImageHint}
                >
                  {uploading ? "…" : "+"}
                </button>
              )}
              <input
                id="bf-image-upload"
                className="visually-hidden"
                type="file"
                accept="image/*"
                onChange={handleFile}
                disabled={uploading}
              />
            </div>
          </section>

          {/* Visibility card: toggle for is_active */}
          <section className="admin-card">
            <h3 className="admin-card__title">{t.admin.visibilityTitle}</h3>
            <p className="admin-card__text">{t.banners.visibilityText}</p>
            <label className="admin-card__toggle">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              <span>{active ? t.admin.fieldActive : t.admin.visibilityHidden}</span>
            </label>
          </section>
        </div>

        {/* ---------------- Right column: banner details ------------------- */}
        <div className="admin-form__main">
          <div className="admin-form__head">
            <div>
              <h2 className="admin-form__title">
                {initial ? t.banners.formTitleEdit : t.banners.formTitleNew}
              </h2>
              <p className="admin-form__subtitle">{t.banners.formSubtitle}</p>
            </div>
          </div>

          {error && <p className="admin-form__error" role="alert">{error}</p>}

          <div className="admin-form__grid">
            {/* link dropdown */}
            <div className="admin-form__field">
              <label htmlFor="bf-link">{t.banners.fieldLink}</label>
              <select id="bf-link" value={link} onChange={(e) => setLink(e.target.value)}>
                {LINK_PRESETS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {t.banners.linkOptions[p.key]}
                  </option>
                ))}
                <option value="custom">{t.banners.linkOptions.custom}</option>
              </select>
            </div>

            {/* custom link (only when "Other link" is chosen) */}
            {link === "custom" && (
              <div className="admin-form__field">
                <label htmlFor="bf-custom">{t.banners.fieldCustomLink}</label>
                <input id="bf-custom" type="text" placeholder="https://…" value={customLink} onChange={(e) => setCustomLink(e.target.value)} />
                <p className="admin-form__hint">{t.banners.fieldCustomLinkHint}</p>
              </div>
            )}
          </div>

          <div className="admin-form__buttons">
            <button className="btn btn--outline" type="button" onClick={onCancel} disabled={busy}>
              {t.banners.cancel}
            </button>
            <button className="btn btn--primary" type="submit" disabled={busy || uploading}>
              {t.banners.save}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
