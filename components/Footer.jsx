"use client";

// ==========================================================================
// Footer — shop info, opening hours, contact and social links.
// All facts (address, hours, links, WhatsApp number) come from
// data/shopInfo.js; all labels come from the translation dictionaries.
// ==========================================================================

import { useLanguage, format } from "@/lib/i18n";
import { shopInfo, whatsappLink } from "@/data/shopInfo";

// Small inline social icons — no icon library needed.
const socialIcons = {
  instagram: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
    </svg>
  ),
  facebook: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 8h2.5V4.5H14c-2.5 0-4.5 2-4.5 4.5v2.5H7V15h2.5v6h3v-6H15l.5-3.5h-3v-2.5c0-.8.2-1 1.5-1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  ),
  tiktok: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 4v9.5a3.5 3.5 0 1 1-3-3.46"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M14 4c.6 2.4 2.3 4 4.8 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
};

export default function Footer() {
  const { t, language } = useLanguage();
  const waLink = whatsappLink(shopInfo.whatsappGreeting[language]);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          {/* Brand + short intro */}
          <div>
            <p className="footer__brand-name">{shopInfo.name}</p>
            <p className="footer__text">{t.footer.about}</p>
            <p className="footer__title footer__title--social">{t.footer.followUs}</p>
            <div className="footer__social">
              {shopInfo.social.map((item) => (
                <a
                  key={item.icon}
                  className="icon-btn"
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                >
                  {socialIcons[item.icon]}
                </a>
              ))}
            </div>
          </div>

          {/* Visit us — the shop address */}
          <div>
            <h3 className="footer__title">{t.footer.shopTitle}</h3>
            <ul className="footer__list">
              {shopInfo.addressLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          {/* Opening hours */}
          <div>
            <h3 className="footer__title">{t.footer.hoursTitle}</h3>
            <ul className="footer__list">
              {shopInfo.openingHours.map((row) => (
                <li key={row.daysKey}>
                  {/* t.footer[row.daysKey] is the translated day label */}
                  {t.footer[row.daysKey]}: {row.time}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact — WhatsApp CTA */}
          <div>
            <h3 className="footer__title">{t.footer.contactTitle}</h3>
            <a
              className="btn btn--whatsapp"
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.footer.whatsappCta}
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer__bottom">
          <p>{format(t.footer.copyright, { year: new Date().getFullYear() })}</p>
          <p>{t.footer.madeWith}</p>
        </div>
      </div>
    </footer>
  );
}
