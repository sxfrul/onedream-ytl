"use client";

// ==========================================================================
// Product form - used for BOTH "add a product" and "edit product".
// `initial` is null when adding, or the product row when editing.
//
// UX RULES:
//   * Required fields carry a *, optional ones say "(optional)".
//   * Errors appear under the field once it has been visited (or after a
//     Save attempt) - never a single message at the top that hides the rest.
//   * Inputs are gated: prices accept only money (2 decimals), stock only
//     whole numbers, the sale price unlocks once a price is entered, and
//     text fields have length limits with a counter.
//   * Save is disabled while a photo uploads, and when editing with
//     nothing changed. Closing with unsaved changes asks first.
//
// PRICING: "Price" = normal price; "Sale price" = what customers pay during
// a discount (optional). The form converts it to discount_percent.
//
// DESCRIPTION: one field, any language. It's saved exactly as typed in both
// description_en and description_bm, so customers see it in the language it
// was written in. Editing without touching it keeps the saved columns.
// ==========================================================================

import { useMemo, useRef, useState } from "react";
import { useLanguage, format } from "@/lib/i18n";
import { CATEGORY_IDS, salePrice, percentForSalePrice, uploadProductImage } from "@/lib/products";
import {
  useModal,
  Field,
  CharCounter,
  ImagePicker,
  ConfirmDialog,
  SubmitButton,
  sanitizeMoney,
  sanitizeInt,
  focusFirstError,
} from "@/components/admin/adminKit";

const MAX_NAME = 120;
const MAX_BRAND = 60;
const MAX_DESC = 600;

function initialFields(initial) {
  if (!initial) {
    return {
      name: "",
      brand: "",
      category: "makeup",
      price: "",
      salePriceInput: "",
      stock_qty: "",
      image_url: "",
      description: "",
      best_seller: false,
      is_active: true,
    };
  }
  const price = Number(initial.price);
  const discount = Number(initial.discount_percent) || 0;
  return {
    name: initial.name || "",
    brand: initial.brand || "",
    category: initial.category || "makeup",
    price: String(initial.price ?? ""),
    salePriceInput: discount > 0 ? salePrice(price, discount).toFixed(2) : "",
    stock_qty: String(initial.stock_qty ?? ""),
    image_url: initial.image_url || "",
    description: initial.description_en || initial.description_bm || "",
    best_seller: Boolean(initial.best_seller),
    is_active: initial.is_active !== false,
  };
}

function validate(f, t) {
  const errors = {};
  if (!f.image_url) errors.image_url = t.admin.errImage;
  if (!f.name.trim()) errors.name = t.admin.errName;

  const price = Number(f.price);
  if (f.price === "" || !Number.isFinite(price) || price <= 0) errors.price = t.admin.errPrice;

  if (f.salePriceInput !== "") {
    const sale = Number(f.salePriceInput);
    if (!Number.isFinite(sale) || sale <= 0 || (!errors.price && sale > price)) {
      errors.salePriceInput = t.admin.errSalePrice;
    }
  }

  if (f.stock_qty === "") errors.stock_qty = t.admin.errStock;
  return errors;
}

export default function ProductForm({ initial, onSave, onCancel }) {
  const { t } = useLanguage();

  const startFields = useMemo(() => initialFields(initial), [initial]);
  const [fields, setFields] = useState(startFields);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const formRef = useRef(null);

  const isEditing = Boolean(initial?.id);
  const dirty = useMemo(() => JSON.stringify(fields) !== JSON.stringify(startFields), [fields, startFields]);
  const errors = useMemo(() => validate(fields, t), [fields, t]);
  const errorCount = Object.keys(errors).length;
  const show = (key) => (touched[key] || submitted ? errors[key] : undefined);

  const modal = useModal({ onClose: onCancel, dirty, busy });

  function set(key, value) {
    setFields((f) => ({ ...f, [key]: value }));
  }
  const touch = (key) => () => setTouched((x) => (x[key] ? x : { ...x, [key]: true }));

  const priceOk = !errors.price && fields.price !== "";

  // Live preview: "Customers pay: RM3.99 (0.25% off)"
  const pricePreview = useMemo(() => {
    if (!priceOk) return null;
    const price = Number(fields.price);
    const sale = Number(fields.salePriceInput);
    const hasSale = fields.salePriceInput !== "" && !errors.salePriceInput && sale < price;
    const pay = hasSale ? sale : price;
    const pct = hasSale ? percentForSalePrice(price, sale) : 0;
    return format(t.admin.pricePreview, { price: `RM${pay.toFixed(2)}` }) + (pct > 0 ? ` (${pct}% off)` : "");
  }, [priceOk, fields.price, fields.salePriceInput, errors.salePriceInput, t]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitted(true);
    if (errorCount > 0) {
      requestAnimationFrame(() => focusFirstError(formRef.current));
      return;
    }

    const price = Number(fields.price);
    const sale = fields.salePriceInput === "" ? price : Number(fields.salePriceInput);
    const typedDesc = fields.description.trim();

    // Description: saved as typed in both columns (no translation). An
    // untouched description keeps whatever is already saved.
    const descChanged = !isEditing || fields.description !== startFields.description;
    const description_en = descChanged ? typedDesc : initial?.description_en || "";
    const description_bm = descChanged ? typedDesc : initial?.description_bm || "";

    const name = fields.name.trim();
    const payload = {
      name,
      brand: fields.brand.trim(),
      category: fields.category,
      price,
      discount_percent: percentForSalePrice(price, sale),
      stock_qty: Number(fields.stock_qty),
      image_url: fields.image_url.trim(),
      alt_en: initial?.alt_en?.trim() || name,
      alt_bm: initial?.alt_bm?.trim() || name,
      description_en,
      description_bm,
      best_seller: fields.best_seller,
      is_active: fields.is_active,
    };

    setBusy(true);
    try {
      await onSave(payload); // parent closes the form on success
    } catch (err) {
      if (err.message !== "session-expired") setSubmitError(t.admin.errSave);
      setBusy(false);
    }
  }


  return (
    <div
      className="admin-form"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pf-title"
      onMouseDown={(e) => e.target === e.currentTarget && modal.requestClose()}
    >
      <form
        ref={(el) => {
          formRef.current = el;
          modal.panelRef.current = el;
        }}
        className="admin-form__panel admin-form__panel--split"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* ---------------- Left column: photo + visibility ---------------- */}
        <div className="admin-form__side">
          <section className="admin-card">
            <ImagePicker
              id="pf-image"
              label={t.admin.fieldImage}
              required
              error={submitted ? errors.image_url : undefined}
              value={fields.image_url}
              onChange={(url) => set("image_url", url)}
              upload={uploadProductImage}
              onUploadingChange={setUploading}
              badge={t.admin.coverBadge}
            />
          </section>

          <section className="admin-card">
            <h3 className="admin-card__title">{t.admin.visibilityTitle}</h3>
            <p className="admin-card__text">{t.admin.visibilityText}</p>
            <label className="admin-card__toggle">
              <input type="checkbox" role="switch" checked={fields.is_active} onChange={(e) => set("is_active", e.target.checked)} />
              <span>{fields.is_active ? t.admin.fieldActive : t.admin.visibilityHidden}</span>
            </label>
            <label className="admin-card__toggle">
              <input type="checkbox" role="switch" checked={fields.best_seller} onChange={(e) => set("best_seller", e.target.checked)} />
              <span>{t.admin.fieldBestSeller}</span>
            </label>
          </section>
        </div>

        {/* ---------------- Right column: product details ------------------ */}
        <div className="admin-form__main">
          <div className="admin-form__head">
            <div>
              <h2 className="admin-form__title" id="pf-title">
                {isEditing ? t.admin.formTitleEdit : t.admin.formTitleNew}
              </h2>
            </div>
            <button type="button" className="admin-form__close" onClick={modal.requestClose} aria-label={t.admin.close} disabled={busy}>
              ×
            </button>
          </div>

          {(submitError || (submitted && errorCount > 0)) && (
            <p className="admin-form__error" role="alert">
              {submitError || format(t.admin.fixErrors, { n: errorCount })}
            </p>
          )}

          <fieldset className="admin-form__grid" disabled={busy}>
            <Field id="pf-name" label={t.admin.fieldName} required wide error={show("name")} counter={<CharCounter value={fields.name} max={MAX_NAME} />}>
              {(aria) => (
                <input
                  id="pf-name"
                  type="text"
                  maxLength={MAX_NAME}
                  autoComplete="off"
                  value={fields.name}
                  onChange={(e) => set("name", e.target.value)}
                  onBlur={touch("name")}
                  {...aria}
                />
              )}
            </Field>

            <Field
              id="pf-desc"
              label={t.admin.fieldDesc}
              wide
              counter={<CharCounter value={fields.description} max={MAX_DESC} />}
            >
              {(aria) => (
                <textarea
                  id="pf-desc"
                  rows={3}
                  maxLength={MAX_DESC}
                  value={fields.description}
                  onChange={(e) => set("description", e.target.value)}
                  {...aria}
                />
              )}
            </Field>

            <Field id="pf-brand" label={t.admin.fieldBrand}>
              {(aria) => (
                <input
                  id="pf-brand"
                  type="text"
                  maxLength={MAX_BRAND}
                  autoComplete="off"
                  value={fields.brand}
                  onChange={(e) => set("brand", e.target.value)}
                  {...aria}
                />
              )}
            </Field>

            <Field id="pf-category" label={t.admin.fieldCategory} required>
              {(aria) => (
                <select id="pf-category" value={fields.category} onChange={(e) => set("category", e.target.value)} {...aria}>
                  {CATEGORY_IDS.map((c) => (
                    <option key={c} value={c}>
                      {t.categories[c]}
                    </option>
                  ))}
                </select>
              )}
            </Field>

            <Field id="pf-price" label={t.admin.fieldPrice} required error={show("price")}>
              {(aria) => (
                <div className="admin-form__affix">
                  <span aria-hidden="true">RM</span>
                  <input
                    id="pf-price"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0.00"
                    value={fields.price}
                    onChange={(e) => set("price", sanitizeMoney(e.target.value))}
                    onBlur={touch("price")}
                    {...aria}
                  />
                </div>
              )}
            </Field>

            <Field
              id="pf-sale"
              label={t.admin.fieldSalePrice}
              error={show("salePriceInput")}
              hint={priceOk ? t.admin.fieldSalePriceHint : t.admin.salePriceNeedsPrice}
            >
              {(aria) => (
                <div className="admin-form__affix">
                  <span aria-hidden="true">RM</span>
                  <input
                    id="pf-sale"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder={priceOk ? "-" : ""}
                    value={fields.salePriceInput}
                    disabled={!priceOk && fields.salePriceInput === ""}
                    onChange={(e) => set("salePriceInput", sanitizeMoney(e.target.value))}
                    onBlur={touch("salePriceInput")}
                    {...aria}
                  />
                </div>
              )}
            </Field>

            {pricePreview && (
              <p className="admin-form__preview admin-form__grid--wide" aria-live="polite">
                {pricePreview}
              </p>
            )}

            <Field id="pf-stock" label={t.admin.fieldStock} required error={show("stock_qty")}>
              {(aria) => (
                <input
                  id="pf-stock"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0"
                  value={fields.stock_qty}
                  onChange={(e) => set("stock_qty", sanitizeInt(e.target.value))}
                  onBlur={touch("stock_qty")}
                  {...aria}
                />
              )}
            </Field>
          </fieldset>

          <div className="admin-form__footer">
            <p className="admin-form__hint">
              {t.admin.requiredLegend}
              {isEditing && !dirty && <> · {t.admin.nothingChanged}</>}
            </p>
            <div className="admin-form__buttons">
              <button className="btn btn--outline" type="button" onClick={modal.requestClose} disabled={busy}>
                {t.admin.cancel}
              </button>
              <SubmitButton
                busy={busy}
                busyLabel={t.admin.saving}
                label={isEditing ? t.admin.saveChanges : t.admin.createProduct}
                disabled={uploading || (isEditing && !dirty)}
              />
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
