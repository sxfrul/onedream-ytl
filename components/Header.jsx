"use client";

// ==========================================================================
// Header — logo, navigation, search icon, EN/BM language toggle and the
// "WhatsApp us" button. Sticky at the top of every page.
// --------------------------------------------------------------------------
// On phones the navigation collapses into a burger menu. All visible text
// comes from the translation dictionaries via useLanguage().
// ==========================================================================

import { useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { shopInfo, whatsappLink } from "@/data/shopInfo";

// One inline SVG icon (kept tiny so there are no icon-library dependencies).
// `aria-hidden` because each button already has a text label.
const icons = {
  search: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
};

export default function Header() {
  const { t, language, setLanguage } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const waLink = whatsappLink(shopInfo.whatsappGreeting[language]);

  // The links in the nav. `href` points at sections on the landing page
  // for now; later each becomes its own catalogue page (/makeup, ...).
  const navItems = [
    { label: t.header.navMakeup, href: "#categories" },
    { label: t.header.navSkincare, href: "#categories" },
    { label: t.header.navShoes, href: "#categories" },
    { label: t.header.navBags, href: "#categories" },
    { label: t.header.navPromotions, href: "#promotions" },
  ];

  return (
    <header className="header">
      <div className="container header__inner">
        {/* Logo — text for now; swap for an <Image> if Sarah gets one made */}
        <a href="/" className="logo" aria-label={shopInfo.name}>
          Beauteeq <em>by Sarah</em>
        </a>

        {/* Desktop navigation (hidden on phones) */}
        <nav aria-label="Main navigation">
          <ul className="nav__list">
            {navItems.map((item) => (
              <li key={item.label}>
                <a className="nav__link" href={item.href}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions">
          {/* Search — opens a real search page in a later step. For now it
              simply focuses and shows the placeholder meaningfully. */}
          <button
            type="button"
            className="icon-btn"
            aria-label={t.header.search}
            title={t.header.search}
          >
            {icons.search}
          </button>

          {/* EN / BM toggle. aria-current marks the active language. */}
          <div
            className="lang-toggle"
            role="group"
            aria-label={t.header.language}
          >
            <button
              type="button"
              className="lang-toggle__btn"
              aria-current={language === "en" ? "true" : undefined}
              onClick={() => setLanguage("en")}
            >
              EN
            </button>
            <button
              type="button"
              className="lang-toggle__btn"
              aria-current={language === "bm" ? "true" : undefined}
              onClick={() => setLanguage("bm")}
            >
              BM
            </button>
          </div>

          {/* WhatsApp — the main "how to buy" action, always one tap away */}
          <a
            className="btn btn--whatsapp header__whatsapp"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.header.whatsapp}
          </a>

          {/* Burger (phones only) */}
          <button
            type="button"
            className="icon-btn burger"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t.header.closeMenu : t.header.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="burger__bars" aria-hidden="true">
              <span className="burger__bar" />
              <span className="burger__bar" />
              <span className="burger__bar" />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu — slides open under the header */}
      <div
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? "mobile-menu--open" : ""}`}
      >
        <nav aria-label="Mobile navigation">
          <ul className="mobile-menu__list">
            {navItems.map((item) => (
              <li key={item.label}>
                <a
                  className="mobile-menu__link"
                  href={item.href}
                  onClick={() => setMenuOpen(false)} // close after tapping a link
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                className="btn btn--whatsapp mobile-menu__whatsapp"
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.header.whatsapp}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
