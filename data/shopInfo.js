// ==========================================================================
// SHOP INFORMATION — the single place to edit facts about the shop.
// --------------------------------------------------------------------------
// The WhatsApp button, footer address and opening hours all read from
// this file, so updating a detail only needs one change here.
// ==========================================================================

export const shopInfo = {
  // Shop name shown in the header logo and footer.
  name: "Beauteeq by Sarah",

  // WhatsApp number in international format WITHOUT "+" or spaces.
  // Example: Malaysian number 012-345 6789 becomes "60123456789".
  // Replace this placeholder with Sarah's real number.
  whatsappNumber: "60128593363",

  // Pre-filled text when someone taps "WhatsApp us" (feels more personal).
  whatsappGreeting: {
    en: "Hi Beauteeq by Sarah! I'd like to ask about a product.",
    bm: "Hi Beauteeq by Sarah! Saya nak tanya pasal satu produk.",
  },

  // Physical shop address (shown in the footer).
  addressLines: [
    "Lot 7-8, Ground Floor, Plaza Simanggang",
    "95000 Sri Aman, Sarawak",
    "Malaysia",
  ],

  // Opening hours. Times are plain text so staff can write anything
  // (e.g. "10:00 AM – 8:00 PM" or "selepas solat Jumaat").
  // The day labels themselves are translated in lib/i18n/en.js + bm.js.
  openingHours: [
    { daysKey: "monThu", time: "10:00 AM – 8:00 PM" },
    { daysKey: "friSat", time: "10:00 AM – 9:00 PM" },
    { daysKey: "sunday", time: "12:00 PM – 6:00 PM" },
  ],

  // Social media links — replace "#" with the real profile URLs.
  social: [
    { name: "Facebook", url: "https://web.facebook.com/beauteeqbysarah/", icon: "facebook" },
    { name: "Instagram", url: "#", icon: "instagram" },
    { name: "TikTok", url: "#", icon: "tiktok" },
  ],
};

// Convenience helper: builds a "wa.me" chat link from the number above.
// Used by the header button, hero button and footer.
export function whatsappLink(greeting) {
  const text = encodeURIComponent(greeting || "");
  return `https://wa.me/${shopInfo.whatsappNumber}?text=${text}`;
}
