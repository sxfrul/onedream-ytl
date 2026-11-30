// ==========================================================================
// PROMOTIONS — the "This week's promotions" section.
// --------------------------------------------------------------------------
// STAFF GUIDE — how to add or change a promotion:
//   1. Copy one block below, give it a new `id` (any unique name).
//   2. Put a photo in public/images/promotions/ and set `image`.
//   3. Add the promotion's title + description to BOTH
//      lib/i18n/en.js and lib/i18n/bm.js under `promotions.items`
//      (use the same `id` as the key).
//   4. Pick a `badge`: "bundle", "discount", "new" or "freeshipping".
//   5. `endsAt` is a date like "2026-12-05" (shown as "Valid until ...")
//      or null for "While stocks last".
//   6. Set `active: true` to show it, `false` to hide it without deleting.
//
// FUTURE ADMIN PAGE: each item is plain data with a unique id, and the
// section filters on `active`. When the admin page is built later, it can
// write this exact same shape (to a JSON file or a small database) and
// this section keeps working with NO changes to its code. That is why the
// title/description come from the translation dictionaries by id instead
// of being typed here.
// ==========================================================================

export const promotions = [
  {
    id: "glow-bundle",
    active: true,
    image: "/images/promotions/glow-bundle.jpg",
    alt: {
      en: "A skincare bundle with toner, serum and cream",
      bm: "Set penjagaan kulit dengan toner, serum dan krim",
    },
    badge: "bundle", // "bundle" | "discount" | "new" | "freeshipping"
    endsAt: "2026-12-15", // date (YYYY-MM-DD) or null
  },
  {
    id: "lipstick-sale",
    active: true,
    image: "/images/promotions/lipstick-sale.jpg",
    alt: {
      en: "A row of lipsticks in different shades",
      bm: "Barisan gincel dalam pelbagai warna",
    },
    badge: "discount",
    endsAt: "2026-12-10",
  },
  {
    id: "bag-month",
    active: true,
    image: "/images/promotions/bag-month.jpg",
    alt: {
      en: "A featured handbag of the month",
      bm: "Beg tangan pilihan bulan ini",
    },
    badge: "freeshipping",
    endsAt: null, // no end date — shows "While stocks last"
  },
];
