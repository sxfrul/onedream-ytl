"use client";

// ==========================================================================
// Product detail page - /product/[id]
// --------------------------------------------------------------------------
// A full page (not a modal) shown when a shopper clicks any product card.
// Loads the product live from the database via lib/products.js and shows:
// breadcrumb, big photo, brand, name, price, stock, and the WhatsApp
// order button (the shop's real sales channel - no checkout).
// =========================================================================/

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLanguage, format } from "@/lib/i18n";
import { getProductById, CATEGORY_IDS, salePrice } from "@/lib/products";
import { whatsappLink } from "@/data/shopInfo";
import CartButton from "@/components/CartButton";

export default function ProductPage() {
  const params = useParams();
  const { t, language } = useLanguage();
  const id = params.id;

  const [product, setProduct] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | missing | error
  const [imageLoaded, setImageLoaded] = useState(false); // photo shimmer until it arrives

  useEffect(() => {
    let cancelled = false;
    getProductById(id).then(({ product: p }) => {
      if (cancelled) return;
      if (!p) {
        setState("missing");
      } else {
        setProduct(p);
        setState("ready");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state === "loading") {
    return <ProductPageSkeleton label={t.catalogue.loading} />;
  }

  if (state === "missing" || state === "error" || !product) {
    return (
      <div className="catalogue">
        <div className="container">
          <div className="admin-empty">
            <p>{t.catalogue.notFound}</p>
            <Link className="btn btn--outline" href="/">
              {t.catalogue.backToShop}
            </Link>
          </div>
        </div>
      </div>
    );
  }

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

  // Link back to the product's category page when the category is known.
  const categoryHref = CATEGORY_IDS.includes(product.category)
    ? `/${product.category}`
    : "/";

  return (
    <div className="catalogue">
      <div className="container">
        <nav className="catbreadcrumb" aria-label="Breadcrumb">
          <Link href="/">{t.catalogue.home}</Link>
          <span aria-hidden="true">›</span>
          {product.category && CATEGORY_IDS.includes(product.category) ? (
            <Link href={categoryHref}>
              {t.categories[product.category] || product.category}
            </Link>
          ) : null}
          {product.category && CATEGORY_IDS.includes(product.category) && (
            <span aria-hidden="true">›</span>
          )}
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="productpage">
          <div className={`productpage__media ${imageLoaded ? "" : "productpage__media--loading"}`}>
            <Image
              className="productpage__image"
              src={src}
              alt={alt || product.name}
              width={800}
              height={800}
              unoptimized={isExternal}
              priority
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageLoaded(true)}
            />
          </div>

          <div className="productpage__info">
            {product.brand && (
              <span className="productpage__brand">{product.brand}</span>
            )}
            <h1 className="productpage__name">{product.name}</h1>

            <p className="productpage__price">
              {t.featured.currencySymbol}
              {effective.toFixed(2)}
              {discounted && (
                <>
                  <span className="product-card__price--old">
                    {t.featured.currencySymbol}
                    {Number(product.price).toFixed(2)}
                  </span>
                  <span className="promo-card__badge">
                    {format(t.catalogue.offBadge, { percent: product.discount_percent })}
                  </span>
                </>
              )}
            </p>

            <p className="productpage__stock">{stock}</p>

            {/* Add to cart (hidden when out of stock) + WhatsApp side by side */}
            <div className="productpage__actions">
              {product.stock_qty > 0 && (
                <CartButton product={product} variant="page" />
              )}
              <a
                className="btn btn--whatsapp productpage__wa"
                href={whatsappLink(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.catalogue.askWhatsApp}
              </a>
            </div>

            {/* Description - falls back to a friendly note when the
                product has no description field (the DB schema doesn't
                include one yet, so staff would need to add the column
                and fill it in /admin for real text to appear).          */}
            <div className="productpage__desc">
              <h2 className="productpage__desc-title">{t.catalogue.description}</h2>
              <p className="productpage__desc-text">
                {(language === "bm" ? product.description_bm : product.description_en)
                  || product.description
                  || t.catalogue.noDescription}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Placeholder with the same layout as the real page (breadcrumb, square
// photo, brand, name, price, stock, two buttons, description), so nothing
// jumps when the product arrives.
function ProductPageSkeleton({ label }) {
  return (
    <div className="catalogue" role="status" aria-busy="true" aria-label={label}>
      <div className="container">
        <div className="catbreadcrumb" aria-hidden="true">
          <span className="skeleton pskel__crumb" />
        </div>
        <div className="productpage" aria-hidden="true">
          <div className="productpage__media">
            <span className="skeleton pskel__image" />
          </div>
          <div className="productpage__info">
            <span className="skeleton pskel__brand" />
            <span className="skeleton pskel__name" />
            <span className="skeleton pskel__name pskel__name--short" />
            <span className="skeleton pskel__price" />
            <span className="skeleton pskel__stock" />
            <div className="productpage__actions">
              <span className="skeleton pskel__btn" />
              <span className="skeleton pskel__btn pskel__btn--wide" />
            </div>
            <div className="productpage__desc">
              <span className="skeleton pskel__label" />
              <span className="skeleton pskel__line" />
              <span className="skeleton pskel__line" />
              <span className="skeleton pskel__line pskel__line--short" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
