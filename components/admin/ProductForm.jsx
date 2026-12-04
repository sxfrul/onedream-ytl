"use client";

// ==========================================================================
// Product form - used for BOTH "add a product" and "edit product".
// `initial` is null when adding, or the product row when editing.
// All fields have live validation + a live "customers pay" price preview
// so staff never need a calculator for discounts.
//
// LAYOUT (mirrors a modern commerce dashboard):
//   * Left column - photo card (big cover preview + dashed "+" tile that
//     uploads/replaces the photo) and a Visibility card (toggle switch).
//   * Right column - "Product Details": name, brand, category, pricing,
//     stock, photo link and alt texts.
//
// PRICING (how staff think about it):
//   "Price (RM)"  = the normal price, e.g. 4.00
//   "Sale price (RM)" = what customers pay during a discount, e.g. 3.99
//   Leave sale price empty (or equal to price) = no discount.
// The form converts the sale price into a discount percentage for the
// database, so tiny discounts like RM4.00 → RM3.99 work fine.
// ==========================================================================

import { useMemo, useState } from "react";
import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { CATEGORY_IDS, salePrice, percentForSalePrice, uploadProductImage } from "@/lib/products";
import { useTranslate } from "@/lib/useTranslate";

// Start from a blank product (editing overrides these values).
function blankProduct() {
  return {
    id: null,
    name: "",
    brand: "",
    category: "makeup",
    price: "",
    salePriceInput: "", // what staff type: the price customers pay
    stock_qty: "",
    image_url: "",
    alt_en: "",
    alt_bm: "",
    description_en: "",
    description_bm: "",
    best_seller: false,
    is_active: true,
  };
}

export default function ProductForm({ initial, onSave, onCancel }) {
  const { t, language } = useLanguage();
  const [fields, setFields] = useState(() => {
    if (!initial) return blankProduct();
    // Editing: pre-fill the sale price from the saved discount, if any.
    const savedPrice = Number(initial.price);
    const savedDiscount = Number(initial.discount_percent) || 0;
    const currentSale = savedDiscount > 0 ? salePrice(savedPrice, savedDiscount) : null;
    return {
      ...blankProduct(),
      ...initial,
      price: String(initial.price ?? ""),
      salePriceInput: currentSale ? currentSale.toFixed(2) : "",
      stock_qty: String(initial.stock_qty ?? ""),
    };
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null); // validation/submit error message
  const [uploading, setUploading] = useState(false);
  // AI translation (EN -> BM) for the description field
  const { translating, translate } = useTranslate();

  // Small helper so the handlers below stay one-liners
  function set(key, value) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  // The discount percentage implied by what staff typed (for the payload).
  const discount = useMemo(() => {
    const price = Number(fields.price);
    const sale = Number(fields.salePriceInput);
    if (!fields.price || !fields.salePriceInput) return 0;
    return percentForSalePrice(price, sale);
  }, [fields.price, fields.salePriceInput]);

  // Live preview: "Customers pay RM3.99 (0.25% off)" - blank without a price
  const pricePreview = useMemo(() => {
    const price = Number(fields.price);
    const sale = Number(fields.salePriceInput);
    if (!fields.price || Number.isNaN(price)) return null;
    const pay = fields.salePriceInput && !Number.isNaN(sale) && sale > 0 && sale < price
      ? sale
      : price;
    const off = discount > 0 ? ` (${discount}% off)` : "";
    return format(t.admin.pricePreview, { price: `RM${pay.toFixed(2)}` }) + off;
  }, [fields.price, fields.salePriceInput, discount, t]);

  // Upload a photo chosen on the phone/computer
  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadProductImage(file);
      set("image_url", url);
    } catch {
      setError(t.admin.errSave);
    } finally {
      setUploading(false);
      // Reset so picking the SAME file again still fires onChange
      e.target.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    // --- validation: friendly messages, checked in the same order as the API
    if (!fields.name.trim()) return setError(t.admin.errName);
    const price = Number(fields.price);
    if (fields.price === "" || Number.isNaN(price) || price < 0) {
      return setError(t.admin.errPrice);
    }
    const sale = fields.salePriceInput === "" ? price : Number(fields.salePriceInput);
    if (Number.isNaN(sale) || sale <= 0 || sale > price) {
      return setError(t.admin.errSalePrice);
    }
    const stock = Number(fields.stock_qty);
    if (fields.stock_qty === "" || Number.isNaN(stock) || stock < 0) {
      return setError(t.admin.errStock);
    }

    // The payload matches the API route's whitelist exactly.
    // discount_percent is derived from the sale price staff typed.
    const payload = {
      name: fields.name.trim(),
      brand: fields.brand.trim(),
      category: fields.category,
      price,
      discount_percent: percentForSalePrice(price, sale),
      stock_qty: Math.max(0, Math.round(stock)),
      image_url: fields.image_url.trim(),
      alt_en: fields.alt_en.trim() || fields.name.trim(),
      alt_bm: fields.alt_bm.trim() || fields.name.trim(),
      description_en: fields.description_en.trim(),
      description_bm: fields.description_bm.trim(),
      best_seller: Boolean(fields.best_seller),
      is_active: Boolean(fields.is_active),
    };

    setBusy(true);
    try {
      await onSave(payload); // parent does the actual API call
    } catch {
      setError(t.admin.errSave);
    } finally {
      setBusy(false);
    }
  }

  const isEditing = fields.id !== null;

  return (
    <div className="admin-form" role="dialog" aria-modal="true" aria-label={isEditing ? t.admin.formTitleEdit : t.admin.formTitleNew}>
      <form className="admin-form__panel admin-form__panel--split" onSubmit={handleSubmit}>
        {/* ---------------- Left column: photo + visibility ---------------- */}
        <div className="admin-form__side">
          {/* Photo card: big cover preview + dashed "+" tile */}
          <section className="admin-card">
            <div className="admin-card__gallery">
              {fields.image_url ? (
                <>
                  <div className="admin-card__cover">
                    <Image
                      className="admin-card__cover-img"
                      src={fields.image_url}
                      alt={fields.alt_en || t.admin.fieldImagePreview}
                      width={520}
                      height={520}
                      unoptimized={isExternalUrl(fields.image_url)}
                    />
                    <span className="admin-card__cover-badge">{t.admin.coverBadge}</span>
                  </div>
                  <button
                    type="button"
                    className="admin-card__replace"
                    onClick={() => document.getElementById("pf-image-upload")?.click()}
                    disabled={uploading}
                  >
                    {t.admin.fieldImageUpload}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="admin-card__add-tile"
                  onClick={() => document.getElementById("pf-image-upload")?.click()}
                  disabled={uploading}
                  aria-label={t.admin.fieldImageUpload}
                >
                  {uploading ? "…" : "+"}
                </button>
              )}
              <input
                id="pf-image-upload"
                className="visually-hidden"
                type="file"
                accept="image/*"
                onChange={handleFile}
                disabled={uploading}
              />
            </div>
          </section>

          {/* Visibility card: toggle for is_active + best seller flag */}
          <section className="admin-card">
            <h3 className="admin-card__title">{t.admin.visibilityTitle}</h3>
            <p className="admin-card__text">{t.admin.visibilityText}</p>
            <label className="admin-card__toggle">
              <input
                type="checkbox"
                checked={fields.is_active}
                onChange={(e) => set("is_active", e.target.checked)}
              />
              <span>{fields.is_active ? t.admin.fieldActive : t.admin.visibilityHidden}</span>
            </label>
            <label className="admin-card__toggle">
              <input
                type="checkbox"
                checked={fields.best_seller}
                onChange={(e) => set("best_seller", e.target.checked)}
              />
              <span>{t.admin.fieldBestSeller}</span>
            </label>
          </section>
        </div>

        {/* ---------------- Right column: product details ------------------ */}
        <div className="admin-form__main">
          <div className="admin-form__head">
            <div>
              <h2 className="admin-form__title">
                {isEditing ? t.admin.formTitleEdit : t.admin.formTitleNew}
              </h2>
              <p className="admin-form__subtitle">{t.admin.formSubtitle}</p>
            </div>
          </div>

          {error && <p className="admin-form__error" role="alert">{error}</p>}

          <div className="admin-form__grid">
              {/* name - full width */}
              <div className="admin-form__field admin-form__grid--wide">
                <label htmlFor="pf-name">{t.admin.fieldName} *</label>
                <input id="pf-name" type="text" value={fields.name} onChange={(e) => set("name", e.target.value)} required />
              </div>

              {/* descriptions - the answers customers keep asking about.
                  Written once here, shown on the product page forever.
                  The BM field has a one-tap AI translation from the English. */}
              <div className="admin-form__field">
                <label htmlFor="pf-desc-en">{t.admin.fieldDescEn}</label>
                <textarea
                  id="pf-desc-en"
                  rows={3}
                  value={fields.description_en}
                  onChange={(e) => set("description_en", e.target.value)}
                  placeholder={t.admin.fieldDescHint}
                />
              </div>
              <div className="admin-form__field">
                <label htmlFor="pf-desc-bm">
                  {t.admin.fieldDescBm}
                  {/* Auto-translate the English description into this field */}
                  <button
                    type="button"
                    className="translate-btn"
                    disabled={translating || !fields.description_en.trim()}
                    onClick={async () => {
                      const bm = await translate(fields.description_en);
                      if (bm) {
                        set("description_bm", bm);
                      } else {
                        setError(t.admin.translateError);
                      }
                    }}
                  >
                    {translating ? t.admin.translating : "✦ " + t.admin.translateToBm}
                  </button>
                </label>
                <textarea
                  id="pf-desc-bm"
                  rows={3}
                  value={fields.description_bm}
                  onChange={(e) => set("description_bm", e.target.value)}
                  placeholder={t.admin.fieldDescHint}
                />
              </div>

              {/* brand + category */}
              <div className="admin-form__field">
                <label htmlFor="pf-brand">{t.admin.fieldBrand}</label>
                <input id="pf-brand" type="text" value={fields.brand} onChange={(e) => set("brand", e.target.value)} />
              </div>
              <div className="admin-form__field">
                <label htmlFor="pf-category">{t.admin.fieldCategory}</label>
                <select id="pf-category" value={fields.category} onChange={(e) => set("category", e.target.value)}>
                  {CATEGORY_IDS.map((c) => (
                    <option key={c} value={c}>
                      {t.categories[c]}
                    </option>
                  ))}
                </select>
              </div>

              {/* price + sale price, with the live preview under them */}
              <div className="admin-form__field">
                <label htmlFor="pf-price">{t.admin.fieldPrice} *</label>
                <input id="pf-price" type="number" min="0" step="0.01" inputMode="decimal" value={fields.price} onChange={(e) => set("price", e.target.value)} required />
              </div>
              <div className="admin-form__field">
                <label htmlFor="pf-sale">{t.admin.fieldSalePrice}</label>
                <input id="pf-sale" type="number" min="0" step="0.01" inputMode="decimal" value={fields.salePriceInput} onChange={(e) => set("salePriceInput", e.target.value)} placeholder="-" />
                <p className="admin-form__hint">{t.admin.fieldSalePriceHint}</p>
              </div>

              {pricePreview && (
                <p className="admin-form__preview admin-form__grid--wide">{pricePreview}</p>
              )}

              {/* stock */}
              <div className="admin-form__field">
                <label htmlFor="pf-stock">{t.admin.fieldStock} *</label>
                <input id="pf-stock" type="number" min="0" step="1" inputMode="numeric" value={fields.stock_qty} onChange={(e) => set("stock_qty", e.target.value)} required />
              </div>
            </div>

          <div className="admin-form__buttons">
            <button className="btn btn--outline" type="button" onClick={onCancel} disabled={busy}>
              {t.admin.cancel}
            </button>
            <button className="btn btn--primary" type="submit" disabled={busy || uploading}>
              {busy ? t.admin.saving : t.admin.save}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

// Photos uploaded to Supabase are full URLs; photos in /public are paths.
// next/image needs `unoptimized` for outside URLs we haven't whitelisted.
function isExternalUrl(url) {
  return url.startsWith("http");
}
