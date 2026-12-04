"use client";

// ==========================================================================
// Promotions - the "This week's promotions" section on the homepage.
// --------------------------------------------------------------------------
// Reads LIVE promotions from the database (staff manage them in the
// admin Promotions tab). When no promotions exist yet - or the database
// is unreachable - it falls back to the original static content in
// data/promotions.js, so the homepage never looks broken.
//
// Staff-uploaded promos carry their own title/text per language; the
// static ones keep their text in the translation dictionaries. The
// rendering below handles both shapes via one small mapper.
// ==========================================================================

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { getActivePromotions } from "@/lib/products";
import { promotions as staticPromotions } from "@/data/promotions";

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

// The one shape this component renders: { id, title, text, image, alt,
// badge, endsAt }. DB rows and static data both map onto it.
function toDisplay(promo, t, language, fromDb) {
  if (fromDb) {
    return {
      id: `db-${promo.id}`,
      title: (language === "bm" && promo.title_bm) || promo.title_en,
      text: (language === "bm" && promo.text_bm) || promo.text_en,
      image: promo.image_url,
      alt: promo.title_en,
      badge: promo.badge,
      endsAt: promo.ends_at,
    };
  }
  // Static: text lives in the translation dictionaries keyed by id
  const text = t.promotions.items[promo.id];
  return {
    id: promo.id,
    title: text ? text.title : promo.id,
    text: text ? text.text : "",
    image: promo.image,
    alt: promo.alt[language],
    badge: promo.badge,
    endsAt: promo.endsAt,
  };
}

export default function Promotions() {
  const { t, language } = useLanguage();

  const [dbPromos, setDbPromos] = useState(null); // null = not loaded yet

  useEffect(() => {
    let cancelled = false;
    getActivePromotions().then((list) => {
      if (!cancelled) setDbPromos(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Live DB promos when any exist; otherwise the static ones
  const useDb = Array.isArray(dbPromos) && dbPromos.length > 0;
  const activePromos = useDb
    ? dbPromos.map((p) => toDisplay(p, t, language, true))
    : staticPromotions.filter((p) => p.active).map((p) => toDisplay(p, t, language, false));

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
            const badgeLabel = t.promotions.badges[promo.badge];
            return (
              <article key={promo.id} className="promo-card">
                <div className="promo-card__image">
                  <Image
                    src={promo.image}
                    alt={promo.alt}
                    fill
                    sizes="(min-width: 768px) 256px, 100vw"
                    unoptimized={promo.image.startsWith("http")}
                  />
                  {badgeLabel && (
                    <span className="promo-card__badge">{badgeLabel}</span>
                  )}
                </div>
                <div className="promo-card__body">
                  <h3 className="promo-card__title">{promo.title}</h3>
                  {promo.text && <p className="promo-card__text">{promo.text}</p>}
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
