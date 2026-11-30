"use client";

// ==========================================================================
// Featured products — the "Best Sellers" row.
// --------------------------------------------------------------------------
// Product names, brands and prices are the same in every language (they are
// product data, not UI text), so they come straight from
// data/featuredProducts.js. Only the labels around them are translated.
//
// On phones this row swipes horizontally (like Shopee/Lazada); on desktop
// it becomes a 4-across grid — that behaviour lives in globals.css.
// ==========================================================================

import Image from "next/image";
import { useLanguage } from "@/lib/i18n";
import { featuredProducts } from "@/data/featuredProducts";

// "39.9" -> "RM39.90" (money formatting, language-aware)
function formatPrice(amount, currencySymbol, language) {
  return `${currencySymbol}${amount.toLocaleString(
    language === "bm" ? "ms-MY" : "en-MY",
    { minimumFractionDigits: 2 }
  )}`;
}

export default function FeaturedProducts() {
  const { t, language } = useLanguage();
  const currency = t.featured.currencySymbol;

  return (
    <section id="featured" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{t.featured.eyebrow}</span>
          <h2 className="section-head__title">{t.featured.title}</h2>
        </div>

        <div
          className="products-scroller"
          // Voice the swipe row to screen readers as a list, not a table
          role="list"
          aria-label={t.featured.title}
        >
          {featuredProducts.map((product) => (
            <article key={product.id} className="product-card" role="listitem">
              <div
                // wrapper with position:relative, so the ribbon can sit on top
                className={product.bestSeller ? "product-card__tag" : undefined}
              >
                <Image
                  className="product-card__image"
                  src={product.image}
                  alt={product.alt[language]}
                  width={440}
                  height={440}
                />
                {product.bestSeller && (
                  <span className="product-card__flag">
                    {t.featured.bestSeller}
                  </span>
                )}
              </div>
              <div className="product-card__body">
                <span className="product-card__brand">{product.brand}</span>
                <h3 className="product-card__name">{product.name}</h3>
                <p>
                  <span className="product-card__price">
                    {formatPrice(product.price, currency, language)}
                  </span>
                  {product.oldPrice && (
                    <span className="product-card__price--old">
                      {formatPrice(product.oldPrice, currency, language)}
                    </span>
                  )}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
