"use client";

// ==========================================================================
// ProductCard - one product tile used by the catalogue, search and landing
// pages. Shows photo, brand, name, sale price (crossed-out original when
// discounted), stock badges and the Best Seller ribbon.
//
// Clicking the card navigates to the product's own page at
// /product/[id] (a full page, not a modal).
//
// `href` (optional): overrides the default /product/[id] link target.
// `variant` (optional): "boutique" (default, used on the landing page's
// Best Sellers) or "minimal" - the flatter, MUJI-style tile used on the
// category pages (no card background, plain sans-serif name).
// ==========================================================================

import Image from "next/image";
import Link from "next/link";
import { useLanguage, format } from "@/lib/i18n";
import { salePrice } from "@/lib/products";
import CartButton from "@/components/CartButton";

export default function ProductCard({ product, href, variant }) {
  const { t, language } = useLanguage();
  const minimal = variant === "minimal";
  const cardClass = minimal ? "product-card--minimal" : "product-card";
  const link = href || `/product/${product.id}`;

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
    <Link href={link} className={`${cardClass} product-card__link`}>
      {/* Always positioned: the badges AND the quick-add "+" button are
          absolutely placed inside this box. (It used to get the class only
          when a badge showed, so on other cards the "+" escaped the card.) */}
      <div className="product-card__tag">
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

        {/* Quick add-to-cart (overlay button; out-of-stock hides it) */}
        {stock > 0 && <CartButton product={product} variant="card" />}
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
    </Link>
  );
}
