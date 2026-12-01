// ==========================================================================
// FEATURED PRODUCTS — sample data for the "Best Sellers" row and the
// catalogue pages' FALLBACK MODE (shown when the database isn't connected).
// --------------------------------------------------------------------------
// NOTE: product names, brand names and prices are the same in every
// language (that's why they are plain text here, not translation keys).
// Once Supabase is connected, staff add products in /admin and this file
// is only a safety net.
//
// `category` is one of: makeup | skincare | fragrance | shoes | bags
// `image` lives in public/images/products/ — square photos look best.
// `oldPrice` is optional; only shown when a product is on offer.
// `bestSeller: true` shows the ribbon on the photo.
// ==========================================================================

export const featuredProducts = [
  {
    id: "velvet-lip-01",
    brand: "Beauteeq Pick",
    name: "Velvet Matte Lipstick — Rosewood",
    category: "makeup",
    price: 39.9,
    image: "/images/products/lipstick-rosewood.jpg",
    bestSeller: true,
    alt: {
      en: "Velvet matte lipstick in rosewood shade",
      bm: "Gincel matte velvet warna rosewood",
    },
  },
  {
    id: "serum-nia-02",
    brand: "Glow Lab",
    name: "Niacinamide Brightening Serum",
    category: "skincare",
    price: 59.0,
    oldPrice: 75.0,
    image: "/images/products/serum-niacinamide.jpg",
    bestSeller: true,
    alt: {
      en: "Niacinamide brightening serum bottle",
      bm: "Botol serum pencerah niacinamide",
    },
  },
  {
    id: "cushion-03",
    brand: "Beauteeq Pick",
    name: "Dewy Cushion Foundation — Natural Beige",
    category: "makeup",
    price: 65.0,
    image: "/images/products/cushion-foundation.jpg",
    bestSeller: false,
    alt: {
      en: "Dewy cushion foundation compact",
      bm: "Kompak cushion foundation berkesan dewy",
    },
  },
  {
    id: "tote-04",
    brand: "Sarah's Choice",
    name: "Everyday Leather Tote — Caramel",
    category: "bags",
    price: 149.0,
    oldPrice: 189.0,
    image: "/images/products/tote-caramel.jpg",
    bestSeller: true,
    alt: {
      en: "Caramel leather tote bag",
      bm: "Beg tote kulit warna karamel",
    },
  },
  {
    id: "heels-05",
    brand: "Sarah's Choice",
    name: "Pointed Flats — Blush",
    category: "shoes",
    price: 89.0,
    image: "/images/products/flats-blush.jpg",
    bestSeller: false,
    alt: {
      en: "Blush coloured pointed flats",
      bm: "Kasut rata hujung tajam warna blush",
    },
  },
  {
    id: "palette-06",
    brand: "Glow Lab",
    name: "Barely There Eyeshadow Palette",
    category: "makeup",
    price: 79.0,
    image: "/images/products/eyeshadow-palette.jpg",
    bestSeller: true,
    alt: {
      en: "Neutral eyeshadow palette",
      bm: "Palet bayang mata warna neutral",
    },
  },
];
