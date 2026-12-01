"use client";

// ==========================================================================
// Product form — used for BOTH "add a product" and "edit product".
// `initial` is null when adding, or the product row when editing.
// All fields have live validation + a live "customers pay" price preview
// so staff never need a calculator for discounts.
// ==========================================================================

import { useMemo, useState } from "react";
import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { CATEGORY_IDS, salePrice, uploadProductImage } from "@/lib/products";

// Start from a blank product (editing overrides these values).
function blankProduct() {
  return {
    id: null,
    name: "",
    brand: "",
    category: "makeup",
    price: "",
    discount_percent: "",
    stock_qty: "",
    image_url: "",
    alt_en: "",
    alt_bm: "",
    best_seller: false,
    is_active: true,
  };
}

export default function ProductForm({ initial, onSave, onCancel }) {
  const { t, language } = useLanguage();

  const [fields, setFields] = useState(() => {
    if (!initial) return blankProduct();
    // Editing: copy the row, turning numbers into strings for the inputs
    return {
      ...blankProduct(),
      ...initial,
      price: String(initial.price ?? ""),
      discount_percent: String(initial.discount_percent ?? ""),
      stock_qty: String(initial.stock_qty ?? ""),
    };
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null); // validation/submit error message
  const [uploading, setUploading] = useState(false);

  // Small helper so the handlers below stay one-liners
  function set(key, value) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  // Live preview of the discounted price (blank until a price is typed)
  const pricePreview = useMemo(() => {
    const price = Number(fields.price);
    if (!fields.price || Number.isNaN(price)) return null;
    const afterDiscount = salePrice(price, Number(fields.discount_percent) || 0);
    return format(t.admin.pricePreview, { price: `RM${afterDiscount.toFixed(2)}` });
  }, [fields.price, fields.discount_percent, t]);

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
    const stock = Number(fields.stock_qty);
    if (fields.stock_qty === "" || Number.isNaN(stock) || stock < 0) {
      return setError(t.admin.errStock);
    }

    // The payload matches the API route's whitelist exactly.
    const payload = {
      name: fields.name.trim(),
      brand: fields.brand.trim(),
      category: fields.category,
      price,
      discount_percent: Math.min(100, Math.max(0, Number(fields.discount_percent) || 0)),
      stock_qty: Math.max(0, Math.round(stock)),
      image_url: fields.image_url.trim(),
      alt_en: fields.alt_en.trim() || fields.name.trim(),
      alt_bm: fields.alt_bm.trim() || fields.name.trim(),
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
      <form className="admin-form__panel" onSubmit={handleSubmit}>
        <h2 className="admin-form__title">
          {isEditing ? t.admin.formTitleEdit : t.admin.formTitleNew}
        </h2>

        {error && <p className="admin-form__error" role="alert">{error}</p>}

        <div className="admin-form__grid">
          {/* name + brand */}
          <div className="admin-form__field">
            <label htmlFor="pf-name">{t.admin.fieldName} *</label>
            <input id="pf-name" type="text" value={fields.name} onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div className="admin-form__field">
            <label htmlFor="pf-brand">{t.admin.fieldBrand}</label>
            <input id="pf-brand" type="text" value={fields.brand} onChange={(e) => set("brand", e.target.value)} />
          </div>

          {/* category */}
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

          {/* price + discount, with the live preview under them */}
          <div className="admin-form__field">
            <label htmlFor="pf-price">{t.admin.fieldPrice} *</label>
            <input id="pf-price" type="number" min="0" step="0.01" inputMode="decimal" value={fields.price} onChange={(e) => set("price", e.target.value)} required />
          </div>
          <div className="admin-form__field">
            <label htmlFor="pf-discount">{t.admin.fieldDiscount}</label>
            <input id="pf-discount" type="number" min="0" max="100" step="1" inputMode="numeric" value={fields.discount_percent} onChange={(e) => set("discount_percent", e.target.value)} />
            {pricePreview && <p className="admin-form__preview">{pricePreview}</p>}
          </div>

          {/* stock */}
          <div className="admin-form__field">
            <label htmlFor="pf-stock">{t.admin.fieldStock} *</label>
            <input id="pf-stock" type="number" min="0" step="1" inputMode="numeric" value={fields.stock_qty} onChange={(e) => set("stock_qty", e.target.value)} required />
          </div>

          {/* photo: upload OR paste a link, plus a small preview */}
          <div className="admin-form__field admin-form__grid--wide">
            <label htmlFor="pf-image">{t.admin.fieldImage}</label>
            <div className="admin-form__upload">
              {fields.image_url ? (
                <Image className="admin-form__thumb" src={fields.image_url} alt={t.admin.fieldImagePreview} width={80} height={80} unoptimized={isExternalUrl(fields.image_url)} />
              ) : null}
              <input id="pf-image-upload" type="file" accept="image/*" onChange={handleFile} disabled={uploading} />
              <label htmlFor="pf-image-upload" className="admin-form__hint">{t.admin.fieldImageUpload}</label>
              <input id="pf-image" type="url" placeholder="https://…" value={fields.image_url.startsWith("/") ? "" : fields.image_url} onChange={(e) => set("image_url", e.target.value)} />
              <p className="admin-form__hint">{t.admin.fieldImageOr}</p>
            </div>
          </div>

          {/* alt text (accessibility) */}
          <div className="admin-form__field">
            <label htmlFor="pf-alt-en">{t.admin.fieldAltEn}</label>
            <input id="pf-alt-en" type="text" value={fields.alt_en} onChange={(e) => set("alt_en", e.target.value)} />
          </div>
          <div className="admin-form__field">
            <label htmlFor="pf-alt-bm">{t.admin.fieldAltBm}</label>
            <input id="pf-alt-bm" type="text" value={fields.alt_bm} onChange={(e) => set("alt_bm", e.target.value)} />
          </div>

          {/* checkboxes */}
          <label className="admin-form__check">
            <input type="checkbox" checked={fields.best_seller} onChange={(e) => set("best_seller", e.target.checked)} />
            {t.admin.fieldBestSeller}
          </label>
          <label className="admin-form__check">
            <input type="checkbox" checked={fields.is_active} onChange={(e) => set("is_active", e.target.checked)} />
            {t.admin.fieldActive}
          </label>
        </div>

        <div className="admin-form__buttons">
          <button className="btn btn--outline" type="button" onClick={onCancel} disabled={busy}>
            {t.admin.cancel}
          </button>
          <button className="btn btn--primary" type="submit" disabled={busy || uploading}>
            {busy ? t.admin.saving : t.admin.save}
          </button>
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
