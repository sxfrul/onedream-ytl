// ==========================================================================
// HERO SLIDES - the big banner photos at the top of the landing page.
// --------------------------------------------------------------------------
// HOW TO CHANGE THE PHOTOS (two options):
//   1. Drop a new image into public/images/hero/ (same or new filename)
//      and update `image` below. Wide photos (landscape) work best.
//   2. Change the text via `textKey` - no, wait: all visible text is
//      translated, so the headline/sub/button for each slide live in
//      lib/i18n/en.js and lib/i18n/bm.js under `hero.slides`.
//      This file only says WHICH translation keys each slide uses.
// ==========================================================================

export const heroSlides = [
  {
    // Slides are 0, 1, 2... - must match hero.slides in the i18n files.
    id: "new-season",
    textKey: 0,

    // Path inside the public/ folder. Replace slide-1.jpg with a real photo
    // of the shop or products, keeping the filename (and size) similar.
    image: "/images/hero/slide-1.jpg",

    // alt: EN / BM descriptions for screen readers + when the image fails.
    alt: { en: "Cosmetics arranged on a marble table", bm: "Alat solek disusun di atas meja marmar" },

    // Which part of the photo to keep visible on phones (object-position).
    focus: "center",
  },
  {
    id: "makeup-sale",
    textKey: 1,
    image: "/images/hero/slide-2.jpg",
    alt: {
      en: "Lipsticks in shades of pink and rose",
      bm: "Gincel dalam warna merah jambu dan rose",
    },
    focus: "center",
  },
  {
    id: "bags-shoes",
    textKey: 2,
    image: "/images/hero/slide-3.jpg",
    alt: {
      en: "A handbag and heels styled together",
      bm: "Beg tangan dan kasut tumit tinggi dihias bersama",
    },
    focus: "center",
  },
];
