"use client";

// ==========================================================================
// Footer — shop info, opening hours, contact and social links.
// All facts (address, hours, links, WhatsApp number) come from
// data/shopInfo.js; all labels come from the translation dictionaries.
// ==========================================================================

import Image from "next/image";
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
            <Image
              className="footer__brand-logo"
              src="/images/logo.png"
              alt={shopInfo.name}
              width={360}
              height={95}
            />
            <p className="footer__text">{t.footer.about}</p>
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

          {/* Contact — WhatsApp number as plain text */}
          <div>
            <h3 className="footer__title">{t.footer.contactTitle}</h3>
            <p className="footer__text footer__contact-line">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="#ffffff"
                aria-hidden="true"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413" />
              </svg>
              {/* WhatsApp number formatted for humans: 6012... → +60 12-345 6789 style */}
              <a href={waLink} target="_blank" rel="noopener noreferrer">
                +{shopInfo.whatsappNumber.replace(/^(\d{2})(\d{2})(\d{3})(\d{4})$/, "$1 $2-$3 $4")}
              </a>
            </p>

            {/* Social handles — same glyph + text style as the number */}
            {shopInfo.social.map((item) => (
              <p key={item.icon} className="footer__text footer__contact-line">
                {socialIcons[item.icon]}
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.handle ? `@${item.handle}` : item.name}
                </a>
              </p>
            ))}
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
