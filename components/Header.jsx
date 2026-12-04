"use client";

// ==========================================================================
// Header - logo, navigation, search icon, EN/BM language toggle and the
// "WhatsApp us" button. Sticky at the top of every page.
// --------------------------------------------------------------------------
// On phones the navigation collapses into a burger menu. All visible text
// comes from the translation dictionaries via useLanguage().
// ==========================================================================

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useLanguage } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { shopInfo, whatsappLink } from "@/data/shopInfo";
import { categories } from "@/data/categories";

// One inline SVG icon (kept tiny so there are no icon-library dependencies).
// `aria-hidden` because each button already has a text label.
const icons = {
  search: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  cart: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5h2l2.2 10.4a1.5 1.5 0 0 0 1.47 1.2h7.16a1.5 1.5 0 0 0 1.47-1.18L19.5 8.5H7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10.5" cy="20" r="1.4" fill="currentColor" />
      <circle cx="16.5" cy="20" r="1.4" fill="currentColor" />
    </svg>
  ),
};

export default function Header() {
  const { t, language, setLanguage } = useLanguage();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const waLink = whatsappLink(shopInfo.whatsappGreeting[language]);

  // Navigation links - one per visible category, then Promotions.
  // Hidden categories (e.g. Shoes for now) are skipped automatically.
  const navItems = [
    ...categories
      .filter((c) => c.visible !== false)
      .map((c) => ({ label: t.categories[c.nameKey], href: `/${c.id}` })),
    { label: t.header.navPromotions, href: "/#promotions" },
  ];

  return (
    <header className="header">
      <div className="container header__inner">
        {/* Shop logo - links home */}
        <a href="/" className="logo" aria-label={shopInfo.name}>
          <Image
            className="logo__image"
            src="/images/logo.png"
            alt={shopInfo.name}
            width={360}
            height={95}
            priority
          />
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
          {/* Search - goes to the /search page */}
          <button
            type="button"
            className="icon-btn"
            aria-label={t.header.search}
            title={t.header.search}
            onClick={() => router.push("/search")}
          >
            {icons.search}
          </button>

          {/* Cart - opens the /cart page, badge shows item count */}
          <button
            type="button"
            className="icon-btn header__cart"
            aria-label={t.cart.cartTitle}
            title={t.cart.cartTitle}
            onClick={() => router.push("/cart")}
          >
            {icons.cart}
            {count > 0 && (
              <span className="header__cart-badge" aria-hidden="true">
                {count > 99 ? "99+" : count}
              </span>
            )}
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

      {/* Mobile menu - slides open under the header */}
      <div
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? "mobile-menu--open" : ""}`}
      >
        {/* Search + cart rows on phones - big targets instead of small icons */}
        <div className="mobile-menu__search">
          <button
            type="button"
            className="btn btn--outline mobile-menu__search-btn"
            onClick={() => {
              setMenuOpen(false);
              router.push("/search");
            }}
          >
            {t.header.search}
          </button>
          <button
            type="button"
            className="btn btn--outline mobile-menu__search-btn"
            onClick={() => {
              setMenuOpen(false);
              router.push("/cart");
            }}
          >
            {t.cart.cartTitle}
            {count > 0 ? ` (${count})` : ""}
          </button>
        </div>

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
