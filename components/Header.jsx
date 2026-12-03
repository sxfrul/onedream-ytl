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
  whatsapp: (
    // Official WhatsApp glyph path - white fill like the reference button
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413" />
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

          {/* WhatsApp - the main "how to buy" action, always one tap away */}
          <a
            className="btn btn--whatsapp header__whatsapp"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {icons.whatsapp}
            WhatsApp Us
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
