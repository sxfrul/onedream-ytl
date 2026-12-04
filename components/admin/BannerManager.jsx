"use client";

// ==========================================================================
// BannerManager - the "Banners" tab of the admin page.
// --------------------------------------------------------------------------
// Staff control the big photos at the top of the homepage:
//   * upload a photo (seasonal: Raya, Gawai, everyday)
//   * pick where the banner goes when tapped
//   * reorder with Move up / Move down
//   * show/hide without deleting (seasonal banners come back next year)
// List logic (optimistic reorder/toggle/delete) lives in useSortableList.
// ==========================================================================

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { uploadBannerImage } from "@/lib/products";
import { heroSlides } from "@/data/heroSlides";
import { useSortableList } from "@/components/admin/useSortableList";
import {
  useModal,
  Field,
  ImagePicker,
  ConfirmDialog,
  SubmitButton,
  ListSkeleton,
  LoadError,
  focusFirstError,
} from "@/components/admin/adminKit";

const LINK_PRESETS = [
  { value: "/makeup", key: "makeup" },
  { value: "/skincare", key: "skincare" },
  { value: "/fragrance", key: "fragrance" },
  { value: "/bags", key: "bags" },
  { value: "/#promotions", key: "promotions" },
  { value: "/tryon", key: "tryon" },
  { value: "/", key: "home" },
];

function presetFor(link) {
  return LINK_PRESETS.some((p) => p.value === link) ? link : "custom";
}

// A link is a page on this site ("/sale") or a full https:// address.
function isValidLink(link) {
  if (link.startsWith("/")) return !/\s/.test(link);
  try {
    return new URL(link).protocol === "https:";
  } catch {
    return false;
  }
}

export default function BannerManager() {
  const { t } = useLanguage();
  const list = useSortableList("/api/banners", "banners", "banner");
  const [editing, setEditing] = useState(null); // null | { banner } | { banner: null }
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function confirmDelete() {
    setDeleteBusy(true);
    const ok = await list.remove(deleting);
    setDeleteBusy(false);
    if (ok) setDeleting(null);
  }

  return (
    <div>
      <div className="admin-bar">
        <p className="admin-form__hint">{t.banners.intro}</p>
        <div className="admin-bar__actions">
          <button className="btn btn--primary" type="button" onClick={() => setEditing({ banner: null })}>
            {t.banners.addBanner}
          </button>
        </div>
      </div>

      {list.status === "loading" ? (
        <ListSkeleton rows={3} variant="card" />
      ) : list.status === "error" ? (
        <LoadError onRetry={list.load} />
      ) : (
        <ol className="banner-list">
          {/* The built-in "Shop now" slide: always first on the homepage,
              shown here for reference - it can't be edited, moved or removed. */}
          <li className="banner-card banner-card--locked">
            <div className="banner-card__thumb">
              <Image src={heroSlides[0].image} alt="" width={200} height={113} sizes="200px" />
            </div>
            <div className="banner-card__info">
              <span>
                <span className="pill pill--ok">{t.admin.visible}</span>{" "}
                <span className="pill pill--hidden">{t.banners.defaultSlideBadge}</span>
              </span>
              <span className="banner-card__title">{format(t.banners.defaultSlideTitle, { title: t.hero.slides[0].title, button: t.hero.slides[0].button })}</span>
              <span className="admin-form__hint">{t.banners.defaultSlideNote}</span>
            </div>
            <div className="banner-card__actions banner-card__actions--locked" aria-hidden="true">
              <span className="banner-card__lock">🔒</span>
            </div>
          </li>
          {list.items.map((banner, index) => {
            const rowBusy = list.pendingId !== null;
            return (
              <li key={banner.id} className={`banner-card ${banner.is_active ? "" : "banner-card--hidden"}`} aria-busy={list.pendingId === banner.id || undefined}>
                <div className="banner-card__thumb">
                  <Image
                    src={banner.image_url}
                    alt={banner.alt_en || ""}
                    width={200}
                    height={113}
                    sizes="200px"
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
                  <button className="btn btn--outline btn--small" type="button" disabled={rowBusy || index === 0} onClick={() => list.move(banner, -1)} aria-label={t.banners.moveUp}>
                    ↑
                  </button>
                  <button className="btn btn--outline btn--small" type="button" disabled={rowBusy || index === list.items.length - 1} onClick={() => list.move(banner, 1)} aria-label={t.banners.moveDown}>
                    ↓
                  </button>
                  <button className="btn btn--outline btn--small" type="button" disabled={rowBusy} onClick={() => list.toggleActive(banner)}>
                    {banner.is_active ? t.admin.hide : t.admin.show}
                  </button>
                  <button className="btn btn--outline btn--small" type="button" onClick={() => setEditing({ banner })}>
                    {t.admin.edit}
                  </button>
                  <button className="btn btn--danger btn--small" type="button" onClick={() => setDeleting(banner)}>
                    {t.admin.delete}
                  </button>
                </div>
              </li>
            );
          })}
          {list.items.length === 0 && <li className="admin-empty banner-list__empty">{t.banners.emptyAfterDefault}</li>}
        </ol>
      )}

      {editing && (
        <BannerForm
          initial={editing.banner}
          onCancel={() => setEditing(null)}
          onSave={async (payload) => {
            await list.save(payload, editing.banner?.id);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={t.banners.deleteConfirm}
          confirmLabel={t.admin.confirmDelete}
          cancelLabel={t.banners.cancel}
          busyLabel={t.admin.deleting}
          busy={deleteBusy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

// ===========================================================================
// BannerForm - add or edit one banner (photo + link + visibility)
// ===========================================================================
function BannerForm({ initial, onCancel, onSave }) {
  const { t } = useLanguage();

  const start = useMemo(
    () => ({
      image_url: initial?.image_url || "",
      link: initial ? presetFor(initial.link_url) : "/makeup",
      customLink: initial && presetFor(initial.link_url) === "custom" ? initial.link_url : "",
      is_active: initial ? initial.is_active : true,
    }),
    [initial]
  );
  const [fields, setFields] = useState(start);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const formRef = useRef(null);

  const isEditing = Boolean(initial?.id);
  const dirty = JSON.stringify(fields) !== JSON.stringify(start);
  const set = (key, value) => setFields((f) => ({ ...f, [key]: value }));

  const errors = {};
  if (!fields.image_url) errors.image_url = t.banners.errImage;
  if (fields.link === "custom") {
    const c = fields.customLink.trim();
    if (!c) errors.customLink = t.banners.errLinkEmpty;
    else if (!isValidLink(c)) errors.customLink = t.banners.errLinkFormat;
  }
  const errorCount = Object.keys(errors).length;
  const show = (key) => (touched[key] || submitted ? errors[key] : undefined);

  const modal = useModal({ onClose: onCancel, dirty, busy });

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    setSubmitError(null);
    if (errorCount > 0) {
      requestAnimationFrame(() => focusFirstError(formRef.current));
      return;
    }
    const link = fields.link === "custom" ? fields.customLink.trim() : fields.link;
    setBusy(true);
    try {
      await onSave({
        image_url: fields.image_url,
        link_url: link,
        is_active: fields.is_active,
        alt_en: `Banner linking to ${link}`,
        alt_bm: `Banner ke ${link}`,
      });
    } catch (err) {
      if (err.message !== "session-expired") setSubmitError(t.admin.errSave);
      setBusy(false);
    }
  }

  return (
    <div className="admin-form" role="dialog" aria-modal="true" aria-labelledby="bf-title" onMouseDown={(e) => e.target === e.currentTarget && modal.requestClose()}>
      <form
        ref={(el) => {
          formRef.current = el;
          modal.panelRef.current = el;
        }}
        className="admin-form__panel admin-form__panel--split"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="admin-form__side">
          <section className="admin-card">
            <ImagePicker
              id="bf-image"
              label={t.banners.fieldImage}
              required
              wide
              value={fields.image_url}
              onChange={(url) => set("image_url", url)}
              upload={uploadBannerImage}
              onUploadingChange={setUploading}
              badge={t.banners.coverBadge}
              hint={t.banners.fieldImageHint}
              error={submitted ? errors.image_url : undefined}
            />
          </section>

          <section className="admin-card">
            <h3 className="admin-card__title">{t.admin.visibilityTitle}</h3>
            <p className="admin-card__text">{t.banners.visibilityText}</p>
            <label className="admin-card__toggle">
              <input type="checkbox" role="switch" checked={fields.is_active} onChange={(e) => set("is_active", e.target.checked)} />
              <span>{fields.is_active ? t.admin.fieldActive : t.admin.visibilityHidden}</span>
            </label>
          </section>
        </div>

        <div className="admin-form__main">
          <div className="admin-form__head">
            <div>
              <h2 className="admin-form__title" id="bf-title">
                {isEditing ? t.banners.formTitleEdit : t.banners.formTitleNew}
              </h2>
              <p className="admin-form__subtitle">{t.banners.formSubtitle}</p>
            </div>
            <button type="button" className="admin-form__close" onClick={modal.requestClose} aria-label={t.admin.close} disabled={busy}>
              ×
            </button>
          </div>

          {(submitError || (submitted && errorCount > 0)) && (
            <p className="admin-form__error" role="alert">
              {submitError || t.admin.fixErrorsShort}
            </p>
          )}

          <fieldset className="admin-form__grid admin-form__grid--stacked" disabled={busy}>
            <Field id="bf-link" label={t.banners.fieldLink} required wide>
              {(aria) => (
                <select id="bf-link" value={fields.link} onChange={(e) => set("link", e.target.value)} {...aria}>
                  {LINK_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {t.banners.linkOptions[p.key]}
                    </option>
                  ))}
                  <option value="custom">{t.banners.linkOptions.custom}</option>
                </select>
              )}
            </Field>

            {fields.link === "custom" && (
              <Field id="bf-custom" label={t.banners.fieldCustomLink} required wide error={show("customLink")} hint={t.banners.fieldCustomLinkHint}>
                {(aria) => (
                  <input
                    id="bf-custom"
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    placeholder="/sale  or  https://…"
                    maxLength={300}
                    value={fields.customLink}
                    onChange={(e) => set("customLink", e.target.value.trimStart())}
                    onBlur={() => setTouched((x) => ({ ...x, customLink: true }))}
                    {...aria}
                  />
                )}
              </Field>
            )}
          </fieldset>

          <div className="admin-form__footer">
            <p className="admin-form__hint">
              {t.admin.requiredLegend}
              {isEditing && !dirty && <> · {t.admin.nothingChanged}</>}
            </p>
            <div className="admin-form__buttons">
              <button className="btn btn--outline" type="button" onClick={modal.requestClose} disabled={busy}>
                {t.banners.cancel}
              </button>
              <SubmitButton busy={busy} busyLabel={t.admin.saving} label={isEditing ? t.admin.saveChanges : t.banners.save} disabled={uploading || (isEditing && !dirty)} />
            </div>
          </div>
        </div>
      </form>

      {modal.confirmingDiscard && (
        <ConfirmDialog
          message={t.admin.unsavedConfirm}
          confirmLabel={t.admin.discard}
          cancelLabel={t.admin.keepEditing}
          onConfirm={modal.discard}
          onCancel={modal.keepEditing}
        />
      )}
    </div>
  );
}
