// ==========================================================================
// ENGLISH translations for the whole site.
// --------------------------------------------------------------------------
// RULES for teammates:
//   * ALL visible text on the site lives in this file (and bm.js).
//     Never type real words directly into a component — add a key here
//     instead, so every language gets it automatically.
//   * Product names, brand names and prices are NOT translated; those live
//     in the data/ files.
//   * Keep the keys in the same order in en.js and bm.js so they are easy
//     to compare side by side.
// ==========================================================================

const en = {
  // ---- Header -------------------------------------------------------------
  header: {
    navMakeup: "Makeup",
    navSkincare: "Skincare",
    navShoes: "Shoes",
    navBags: "Bags",
    navPromotions: "Promotions",
    search: "Search",
    searchPlaceholder: "Search products…", // used when search page is built
    language: "Language",
    whatsapp: "WhatsApp us",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },

  // ---- Hero carousel --------------------------------------------------------
  hero: {
    // Accessibility labels for the carousel controls
    prevSlide: "Previous slide",
    nextSlide: "Next slide",
    goToSlide: "Go to slide",
    slideOf: "Slide {n} of {total}",

    // The text of each hero slide. The order (0, 1, 2...) must match
    // data/heroSlides.js — slide 0 uses slides[0], and so on.
    slides: [
      {
        eyebrow: "New Season",
        title: "Beauty that feels like you",
        text: "Makeup and skincare handpicked for our Malaysian weather — long-lasting, gentle, lovely.",
        button: "Shop now",
        buttonHref: "#featured",
      },
      {
        eyebrow: "Makeup Sale",
        title: "Lips that stay all day",
        text: "Our velvet matte lipsticks now at 20% off. Colours that suit every skin tone.",
        button: "View promotions",
        buttonHref: "#promotions",
      },
      {
        eyebrow: "Bags & Shoes",
        title: "Complete your look",
        text: "Bags and shoes chosen to match — from workday classics to weekend statements.",
        button: "Browse bags & shoes",
        buttonHref: "#categories",
      },
    ],
  },

  // ---- Category tiles --------------------------------------------------------
  categories: {
    eyebrow: "Browse",
    title: "Shop by category",
    // "{count} items" shown under each category name
    itemCount: "{count} items",
    // Category display names (one key per category in data/categories.js)
    makeup: "Makeup",
    skincare: "Skincare",
    fragrance: "Fragrance",
    shoes: "Shoes",
    bags: "Bags",
  },

  // ---- Promotions ------------------------------------------------------------
  promotions: {
    eyebrow: "Deals",
    title: "This week's promotions",
    // "Valid until 30 Nov" style line on each promo card
    endsAt: "Valid until {date}",
    noEndDate: "While stocks last",
    empty: "No promotions right now — check back soon!",
    // Badge labels the staff can reuse in data/promotions.js
    badges: {
      bundle: "Bundle Deal",
      discount: "Discount",
      new: "New",
      freeshipping: "Free Shipping",
    },

    // The text of each promotion card. The key MUST match the `id` of an
    // item in data/promotions.js (staff add new ids there + text here).
    items: {
      "glow-bundle": {
        title: "Glow Starter Bundle",
        text: "Toner + serum + moisturiser as a set — save RM30 when you buy them together.",
      },
      "lipstick-sale": {
        title: "Velvet Lipstick — 20% Off",
        text: "Our best-selling velvet mattes, now at a friendly price. Limited shades.",
      },
      "bag-month": {
        title: "Bag of the Month",
        text: "Free shipping within Peninsular Malaysia for this month's featured bag.",
      },
    },
  },

  // ---- Featured products -------------------------------------------------------
  featured: {
    eyebrow: "Best Sellers",
    title: "Loved by our customers",
    viewAll: "View all products",
    bestSeller: "Best Seller",
    currencySymbol: "RM",
  },

  // ---- Footer --------------------------------------------------------------------
  footer: {
    // Short one-liner about the shop under the logo
    about:
      "A cosy beauty boutique in Malaysia. Carefully chosen makeup, skincare, shoes and bags — with friendly advice you can trust.",
    shopTitle: "Visit us",
    hoursTitle: "Opening hours",
    contactTitle: "Get in touch",
    // Days of the week used in the opening hours list
    monThu: "Mon – Thu",
    friSat: "Fri – Sat",
    sunday: "Sunday",
    closed: "Closed",
    whatsappCta: "Chat with us on WhatsApp",
    followUs: "Follow us",
    copyright: "© {year} Beauteeq by Sarah. All rights reserved.",
    madeWith: "Made with love in Malaysia",
  },

  // ---- Generic ---------------------------------------------------------------
  common: {
    // Small labels reused in several places
    shopNow: "Shop now",
    from: "From",
  },
};

export default en;
