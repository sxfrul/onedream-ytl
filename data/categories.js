// ==========================================================================
// CATEGORIES - the tile grid under the hero.
// --------------------------------------------------------------------------
// Each tile shows a photo, the category name (translated - see
// lib/i18n/en.js `categories`), and an item count.
// `nameKey` matches a key inside i18n categories (makeup, skincare, ...).
// `image` lives in public/images/categories/.
// `featured: true` makes a tile bigger than the rest (Makeup for now).
// `visible: false` hides a category from the landing page + navigation
// WITHOUT deleting it - the /shoes page still works; set it back to true
// (or remove the line) when the stock data is ready.
// ==========================================================================

export const categories = [
  {
    id: "makeup",
    nameKey: "makeup",
    image: "/images/categories/makeup.jpg",
    count: 120,
    featured: true,
    href: "#featured",
    alt: { en: "Makeup products laid out neatly", bm: "Produk solek disusun dengan kemas" },
  },
  {
    id: "skincare",
    nameKey: "skincare",
    image: "/images/categories/skincare.jpg",
    count: 80,
    featured: false,
    href: "#featured",
    alt: { en: "Skincare bottles and cream", bm: "Botol dan krim penjagaan kulit" },
  },
  {
    id: "fragrance",
    nameKey: "fragrance",
    image: "/images/categories/fragrance.jpg",
    count: 35,
    featured: false,
    href: "#featured",
    alt: { en: "A perfume bottle", bm: "Sebotol minyak wangi" },
  },
  {
    id: "shoes",
    nameKey: "shoes",
    image: "/images/categories/shoes.jpg",
    count: 40,
    featured: false,
    href: "#featured",
    // HIDDEN for now - stock data comes later. Set to true (or delete the
    // line) to bring Shoes back on the landing page + navigation.
    visible: false,
    alt: { en: "A pair of ladies' shoes", bm: "Sepasang kasut wanita" },
  },
  {
    id: "bags",
    nameKey: "bags",
    image: "/images/categories/bags.jpg",
    count: 30,
    featured: false,
    href: "#featured",
    alt: { en: "A handbag on display", bm: "Beg tangan dipamerkan" },
  },
];
