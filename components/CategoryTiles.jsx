"use client";

// ==========================================================================
// Category tiles - Makeup (big), then Skincare, Fragrance, Shoes, Bags.
// Text comes from i18n; photos come from data/categories.js.
// ==========================================================================

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { categories } from "@/data/categories";

// Categories hidden via `visible: false` in the data file are skipped here,
// so the grid re-flows automatically (e.g. Shoes until stock data is ready).
const visibleCategories = categories.filter((c) => c.visible !== false);

// No empty holes in the grid: the featured tile takes 2 cells, so the LAST
// tile stretches over whatever cells would be left blank in its row - on
// the 2-column phone grid and the 3-column desktop grid alike. Works for
// any number of visible categories.
const cells = visibleCategories.reduce((n, c) => n + (c.featured ? 2 : 1), 0);
const lastSpanMobile = 1 + ((2 - (cells % 2)) % 2);
const lastSpanDesktop = 1 + ((3 - (cells % 3)) % 3);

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
          {visibleCategories.map((cat, index) => (
            <Link
              key={cat.id}
              href={`/${cat.id}`}
              // Makeup gets the "featured" class → bigger tile
              className={`category-tile ${cat.featured ? "category-tile--featured" : ""}`}
              // The last tile stretches over any cells its row would leave empty
              style={
                index === visibleCategories.length - 1 && !cat.featured
                  ? { "--span-mobile": lastSpanMobile, "--span-desktop": lastSpanDesktop }
                  : undefined
              }
            >
              <Image
                className="category-tile__image"
                src={cat.image}
                alt={cat.alt[language]}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
              />
              <span className="category-tile__label-wrap">
                <span className="category-tile__name">
                  {t.categories[cat.nameKey]}
                </span>
                <span className="category-tile__arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>

        {/* Try-on CTA - the fun feature; sits right under the categories */}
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
