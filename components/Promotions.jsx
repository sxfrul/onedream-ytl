"use client";

// ==========================================================================
// Promotions — the "This week's promotions" section.
// --------------------------------------------------------------------------
// This component does NOT know any promotion text. It only:
//   1. reads the list from data/promotions.js,
//   2. keeps the items where active === true,
//   3. looks up each item's title/description in the translation
//      dictionaries using the item's id.
// That separation is on purpose: when the staff admin page is built later
// (writing the same data shape from a form), this section keeps working
// unchanged.
// ==========================================================================

import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { promotions } from "@/data/promotions";

// Turns "2026-12-15" into a friendly date like "15 Dec 2026".
// (toLocaleDateString does the hard work; language-aware for free.)
function friendlyDate(isoDate, language) {
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString(language === "bm" ? "ms-MY" : "en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Promotions() {
  const { t, language } = useLanguage();

  // Only promotions the staff switched on are shown.
  const activePromos = promotions.filter((promo) => promo.active);

  // Nothing active → a friendly note instead of an empty gap.
  if (activePromos.length === 0) {
    return (
      <section id="promotions" className="section section--sand">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{t.promotions.eyebrow}</span>
            <h2 className="section-head__title">{t.promotions.title}</h2>
            <p>{t.promotions.empty}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="promotions" className="section section--sand">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{t.promotions.eyebrow}</span>
          <h2 className="section-head__title">{t.promotions.title}</h2>
        </div>

        <div className="promo-grid">
          {activePromos.map((promo) => {
            // The promo's text, looked up by its id (may be missing if staff
            // forgot to add it to the dictionaries — we handle that safely).
            const text = t.promotions.items[promo.id];
            const badgeLabel = t.promotions.badges[promo.badge];
            return (
              <article key={promo.id} className="promo-card">
                <div className="promo-card__image">
                  <Image
                    src={promo.image}
                    alt={promo.alt[language]}
                    fill
                    sizes="(min-width: 768px) 256px, 100vw"
                  />
                  {badgeLabel && (
                    <span className="promo-card__badge">{badgeLabel}</span>
                  )}
                </div>
                <div className="promo-card__body">
                  <h3 className="promo-card__title">
                    {text ? text.title : promo.id}
                  </h3>
                  {text && <p className="promo-card__text">{text.text}</p>}
                  <p className="promo-card__ends">
                    {promo.endsAt
                      ? format(t.promotions.endsAt, {
                          date: friendlyDate(promo.endsAt, language),
                        })
                      : t.promotions.noEndDate}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
