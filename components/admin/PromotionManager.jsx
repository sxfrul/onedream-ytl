"use client";

// ==========================================================================
// PromotionManager - the "Promotions" tab of the admin page.
// --------------------------------------------------------------------------
// Promotions are ONE flyer: staff upload a PDF (made in Canva, PowerPoint,
// Word...) and the homepage shows its pages as swipeable slides, with a
// "Download PDF" link. Uploading a new PDF replaces the old one.
//
// The PDF's pages are turned into images right here in the browser
// (lib/pdfToImages.js) and uploaded next to the PDF (lib/products.js ->
// uploadFlyer). Customers then only load light JPEGs.
// ==========================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage, format } from "@/lib/i18n";
import { getCurrentFlyer, uploadFlyer, removeFlyer } from "@/lib/products";
import { pdfToImages, FLYER_MAX_BYTES, FLYER_MAX_PAGES } from "@/lib/pdfToImages";
import { useAdmin, ConfirmDialog, LoadError } from "@/components/admin/adminKit";

export default function PromotionManager() {
  const { t, language } = useLanguage();
  const { api, toast } = useAdmin();

  const [flyer, setFlyer] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  // null | { step: "render" | "upload", done, total }
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const busy = progress !== null || removing;

  const load = useCallback(async () => {
    setStatus((s) => (s === "ready" ? s : "loading"));
    try {
      setFlyer(await getCurrentFlyer());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Make sure the staff session is fresh before talking to storage
  // (api() renews an expired token; storage uploads read it afterwards).
  async function ensureSession() {
    await api("/api/promotions?admin=1");
  }

  async function handleFile(file) {
    setError(null);
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return setError(t.promoAdmin.errNotPdf);
    }
    if (file.size > FLYER_MAX_BYTES) return setError(t.promoAdmin.errPdfSize);

    try {
      await ensureSession();
      setProgress({ step: "render", done: 0, total: 0 });
      const pages = await pdfToImages(file, {
        onPage: (done, total) => setProgress({ step: "render", done, total }),
      });
      setProgress({ step: "upload", done: 0, total: pages.length + 1 });
      await uploadFlyer(file, pages, (done, total) => setProgress({ step: "upload", done, total }));
      await load();
      toast(t.promoAdmin.flyerUploaded);
    } catch (err) {
      const code = err?.message;
      if (code === "session-expired") return;
      setError(
        code === "too-many-pages"
          ? format(t.promoAdmin.errPdfPages, { max: FLYER_MAX_PAGES })
          : code === "password"
            ? t.promoAdmin.errPdfPassword
            : code === "unreadable"
              ? t.promoAdmin.errPdfUnreadable
              : t.promoAdmin.errFlyerUpload
      );
    } finally {
      setProgress(null);
    }
  }

  async function handleRemove() {
    setRemoving(true);
    try {
      await ensureSession();
      await removeFlyer();
      setFlyer(null);
      setConfirmRemove(false);
      toast(t.promoAdmin.flyerRemoved);
    } catch (err) {
      if (err?.message !== "session-expired") toast(t.admin.actionFailed, "error");
    } finally {
      setRemoving(false);
    }
  }

  function pickFile() {
    if (!busy) inputRef.current?.click();
  }

  const progressLabel = progress
    ? progress.step === "render"
      ? progress.total
        ? format(t.promoAdmin.preparingPage, { n: progress.done, total: progress.total })
        : t.promoAdmin.readingPdf
      : format(t.promoAdmin.uploadingFile, { n: progress.done, total: progress.total })
    : null;
  const progressPct = progress?.total ? Math.round((progress.done / progress.total) * 100) : 5;

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="application/pdf,.pdf"
      className="visually-hidden"
      tabIndex={-1}
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        handleFile(f);
      }}
    />
  );

  return (
    <div>
      <div className="admin-bar">
        <p className="admin-form__hint">{t.promoAdmin.flyerIntro}</p>
      </div>

      {error && (
        <p className="admin-form__error" role="alert">
          {error}
        </p>
      )}

      {status === "loading" ? (
        <div className="flyer-admin flyer-admin--loading" role="status" aria-label={t.admin.loading}>
          <span className="skeleton flyer-admin__skeleton" />
        </div>
      ) : status === "error" ? (
        <LoadError onRetry={load} />
      ) : progress ? (
        // ---- uploading ----
        <div className="flyer-admin flyer-admin--busy" role="status" aria-live="polite">
          <span className="spinner spinner--lg" aria-hidden="true" />
          <p className="flyer-admin__busy-label">{progressLabel}</p>
          <div className="flyer-admin__bar" aria-hidden="true">
            <span style={{ width: `${progressPct}%` }} />
          </div>
          <p className="admin-form__hint">{t.promoAdmin.keepTabOpen}</p>
        </div>
      ) : flyer ? (
        // ---- current flyer ----
        <div className="flyer-admin">
          <div className="flyer-admin__head">
            <div>
              <span className="pill pill--ok">{t.promoAdmin.flyerLive}</span>
              <p className="flyer-admin__meta">
                {format(flyer.pages.length === 1 ? t.promoAdmin.flyerMetaOne : t.promoAdmin.flyerMeta, {
                  pages: flyer.pages.length,
                  date: flyer.uploadedAt.toLocaleDateString(language === "bm" ? "ms-MY" : "en-MY", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }),
                })}
              </p>
            </div>
            <div className="admin-bar__actions">
              {flyer.pdfUrl && (
                <a className="btn btn--outline btn--small" href={flyer.pdfUrl} target="_blank" rel="noopener noreferrer">
                  {t.promoAdmin.viewPdf}
                </a>
              )}
              <button className="btn btn--primary btn--small" type="button" onClick={pickFile}>
                {t.promoAdmin.replaceFlyer}
              </button>
              <button className="btn btn--danger btn--small" type="button" onClick={() => setConfirmRemove(true)}>
                {t.promoAdmin.removeFlyer}
              </button>
            </div>
          </div>
          <ol className="flyer-admin__pages">
            {flyer.pages.map((src, i) => (
              <li key={src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={format(t.promotions.pageAlt, { n: i + 1 })} loading="lazy" />
                <span>{i + 1}</span>
              </li>
            ))}
          </ol>
          {fileInput}
        </div>
      ) : (
        // ---- no flyer yet: drop zone ----
        <div
          className={`flyer-drop ${dragOver ? "flyer-drop--over" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
        >
          <span className="flyer-drop__icon" aria-hidden="true">
            PDF
          </span>
          <p className="flyer-drop__title">{t.promoAdmin.noFlyer}</p>
          <p className="admin-form__hint">{format(t.promoAdmin.flyerRules, { pages: FLYER_MAX_PAGES })}</p>
          <button className="btn btn--primary" type="button" onClick={pickFile}>
            {t.promoAdmin.uploadFlyer}
          </button>
          {fileInput}
        </div>
      )}

      {confirmRemove && (
        <ConfirmDialog
          message={t.promoAdmin.removeConfirm}
          confirmLabel={t.promoAdmin.removeFlyer}
          cancelLabel={t.promoAdmin.keep}
          busyLabel={t.admin.deleting}
          busy={removing}
          onConfirm={handleRemove}
          onCancel={() => setConfirmRemove(false)}
        />
      )}
    </div>
  );
}
