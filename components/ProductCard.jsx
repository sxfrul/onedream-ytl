"use client";

// ==========================================================================
// ProductCard — one product tile used by BOTH the catalogue pages and the
// landing page's Best Sellers. Shows photo, brand, name, sale price
// (crossed-out original when discounted), stock badges and the
// Best Seller ribbon.
//
// `onClick` (optional): when provided the whole card is clickable and
// opens the product dialog. The landing page passes it too.
// ==========================================================================

import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { salePrice } from "@/lib/products";

export default function ProductCard({ product, onClick }) {
  const { t, language } = useLanguage();

  // The image URL: "/images/..." (local) or a full Supabase URL.
  const src = product.image_url || "/images/products/placeholder.jpg";
  const isExternal = src.startsWith("http");

  const effective = salePrice(product.price, product.discount_percent);
  const discounted = Number(product.discount_percent) > 0;

  // Stock badges (right side of the photo)
  const stock = product.stock_qty;
  const lowStock = stock > 0 && stock <= 3;

  const alt = language === "bm" ? product.alt_bm : product.alt_en;

  return (
    <article
      className={`product-card ${onClick ? "product-card__link" : ""}`}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              // Let keyboard users "click" the card with Enter or Space
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className={product.best_seller || stock === 0 || lowStock ? "product-card__tag" : undefined}>
        <Image
          className="product-card__image"
          src={src}
          alt={alt || product.name}
          width={440}
          height={440}
          unoptimized={isExternal}
        />

        {product.best_seller && (
          <span className={`product-card__flag ${discounted ? "product-card__flag--off" : ""}`}>
            {t.featured.bestSeller}
          </span>
        )}

        {/* "Only 2 left!" / "Out of stock" */}
        {stock === 0 && (
          <span className="product-card__stock product-card__stock--out">
            {t.catalogue.outOfStock}
          </span>
        )}
        {lowStock && (
          <span className="product-card__stock product-card__stock--low">
            {format(t.catalogue.lowStock, { count: stock })}
          </span>
        )}
      </div>

      <div className="product-card__body">
        {product.brand && <span className="product-card__brand">{product.brand}</span>}
        <h3 className="product-card__name">{product.name}</h3>
        <p className="product-card__price">
          {t.featured.currencySymbol}
          {effective.toFixed(2)}
          {discounted && (
            <span className="product-card__price--old">
              {t.featured.currencySymbol}
              {Number(product.price).toFixed(2)}
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
