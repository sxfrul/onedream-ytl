"use client";

// ==========================================================================
// Category tiles — Makeup (big), then Skincare, Fragrance, Shoes, Bags.
// Text comes from i18n; photos + counts come from data/categories.js.
// ==========================================================================

import Image from "next/image";
import Link from "next/link";
import { useLanguage, format } from "@/lib/i18n";
import { categories } from "@/data/categories";

// Categories hidden via `visible: false` in the data file are skipped here,
// so the grid re-flows automatically (e.g. Shoes until stock data is ready).
const visibleCategories = categories.filter((c) => c.visible !== false);

export default function CategoryTiles() {
  const { t, language } = useLanguage();

  return (
    <section id="categories" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{t.categories.eyebrow}</span>
          <h2 className="section-head__title">{t.categories.title}</h2>
        </div>

        <div className="categories__grid">
          {visibleCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/${cat.id}`}
              // Makeup gets the "featured" class → bigger tile
              className={`category-tile ${cat.featured ? "category-tile--featured" : ""}`}
            >
              <Image
                className="category-tile__image"
                src={cat.image}
                alt={cat.alt[language]}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
              />
              <span className="category-tile__label-wrap">
                <span>
                  <span className="category-tile__name">
                    {t.categories[cat.nameKey]}
                  </span>
                  <span className="category-tile__count">
                    {format(t.categories.itemCount, { count: cat.count })}
                  </span>
                </span>
                <span className="category-tile__arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>

        {/* Try-on CTA — the fun feature; sits right under the categories */}
        <div className="tryon-cta">
          <Link href="/tryon" className="btn btn--outline">
            💄 {t.tryon.ctaShort}
          </Link>
        </div>

        {/* Hint: there's more at the physical shop than the site shows yet */}
        <p className="categories__more">{t.categories.moreInStore}</p>
      </div>
    </section>
  );
}
