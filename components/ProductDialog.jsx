"use client";

// ==========================================================================
// ProductDialog - the enlarged view when a shopper taps a product card:
// big photo, name, price, stock, and the WhatsApp order button.
// No checkout needed: the message is pre-filled with the product name and
// price, so Sarah just replies in WhatsApp to close the sale.
// ==========================================================================

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { salePrice } from "@/lib/products";
import { shopInfo, whatsappLink } from "@/data/shopInfo";

export default function ProductDialog({ product, onClose }) {
  const { t, language } = useLanguage();
  const closeButton = useRef(null);

  // Focus the close button when the dialog opens (keyboard-friendly),
  // and close on Escape.
  useEffect(() => {
    closeButton.current?.focus();
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!product) return null;

  const src = product.image_url || "/images/products/placeholder.jpg";
  const isExternal = src.startsWith("http");
  const effective = salePrice(product.price, product.discount_percent);
  const discounted = Number(product.discount_percent) > 0;
  const alt = language === "bm" ? product.alt_bm : product.alt_en;

  // Pre-filled WhatsApp message: "Hi! I'd like to ask about X (RM39.90)."
  const waMessage = format(t.catalogue.waMessage, {
    product: product.name,
    price: `${t.featured.currencySymbol}${effective.toFixed(2)}`,
  });

  const stock =
    product.stock_qty === 0
      ? t.catalogue.outOfStock
      : product.stock_qty <= 3
        ? format(t.catalogue.lowStock, { count: product.stock_qty })
        : t.catalogue.inStock;

  return (
    <div
      className="product-dialog"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      // tapping the dark backdrop closes the dialog
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="product-dialog__panel">
        <button
          ref={closeButton}
          type="button"
          className="product-dialog__close"
          aria-label={t.catalogue.closeDialog}
          onClick={onClose}
        >
          ×
        </button>

        <Image
          className="product-dialog__image"
          src={src}
          alt={alt || product.name}
          width={640}
          height={480}
          unoptimized={isExternal}
        />

        <div className="product-dialog__body">
          {product.brand && (
            <span className="product-dialog__brand">{product.brand}</span>
          )}
          <h2 className="product-dialog__name">{product.name}</h2>

          <p className="product-dialog__price">
            {t.featured.currencySymbol}
            {effective.toFixed(2)}
            {discounted && (
              <>
                <span className="product-dialog__price--old">
                  {t.featured.currencySymbol}
                  {Number(product.price).toFixed(2)}
                </span>
                <span className="promo-card__badge">{format(t.catalogue.offBadge, { percent: product.discount_percent })}</span>
              </>
            )}
          </p>

          <p className="product-dialog__stock">{stock}</p>

          {/* The buy button - WhatsApp is the shop's real sales channel */}
          <a
            className="btn btn--whatsapp"
            href={whatsappLink(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.catalogue.askWhatsApp}
          </a>
        </div>
      </div>
    </div>
  );
}
