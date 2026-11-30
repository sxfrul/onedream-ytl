// ==========================================================================
// TERJEMAHAN BAHASA MELAYU (versi BM laman web ini).
// --------------------------------------------------------------------------
// NOTA untuk rakan sepasukan:
//   * Semua teks yang boleh dilihat di laman web disimpan dalam fail ini
//     (dan en.js). Jangan taip ayat terus dalam komponen — tambah "key"
//     di sini supaya kedua-dua bahasa dapatkannya secara automatik.
//   * Nama produk, nama jenama dan harga TIDAK diterjemah; semua itu
//     berada dalam fail data/.
//   * Susunan key dalam fail ini sama dengan en.js supaya senang
//     dibandingkan bersebelahan.
//
// Gaya BM di sini: BM Malaysia yang semula jadi dan mesra — macam
// berborak di kedai, bukan terjemahan literal yang keras.
// ==========================================================================

const bm = {
  // ---- Header -------------------------------------------------------------
  header: {
    navMakeup: "Makeup",
    navSkincare: "Skincare",
    navShoes: "Kasut",
    navBags: "Beg",
    navPromotions: "Promosi",
    search: "Cari",
    searchPlaceholder: "Cari produk…", // digunakan bila halaman carian siap
    language: "Bahasa",
    whatsapp: "WhatsApp kami",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu",
  },

  // ---- Hero carousel --------------------------------------------------------
  hero: {
    // Label aksesibiliti untuk kawalan karusel
    prevSlide: "Slide sebelumnya",
    nextSlide: "Slide seterusnya",
    goToSlide: "Pergi ke slide",
    slideOf: "Slide {n} daripada {total}",

    // Teks setiap slide hero. Susunan (0, 1, 2...) mesti sama dengan
    // data/heroSlides.js — slide 0 guna slides[0], dan seterusnya.
    slides: [
      {
        eyebrow: "Musim Baharu",
        title: "Kecantikan yang rasa macam anda",
        text: "Makeup dan skincare dipilih khas untuk cuaca Malaysia — tahan lama, lembut, dan menawan.",
        button: "Beli sekarang",
        buttonHref: "#featured",
      },
      {
        eyebrow: "Jualan Makeup",
        title: "Bibir yang kekal sepanjang hari",
        text: "Gincel matte velvet kami kini diskaun 20%. Warna yang sesuai untuk semua ton kulit.",
        button: "Lihat promosi",
        buttonHref: "#promotions",
      },
      {
        eyebrow: "Beg & Kasut",
        title: "Lengkapkan penampilan anda",
        text: "Beg dan kasut yang sepadan — dari klasik hari bekerja hingga gaya hujung minggu.",
        button: "Lihat beg & kasut",
        buttonHref: "#categories",
      },
    ],
  },

  // ---- Category tiles --------------------------------------------------------
  categories: {
    eyebrow: "Layari",
    title: "Beli ikut kategori",
    itemCount: "{count} item",
    makeup: "Makeup",
    skincare: "Skincare",
    fragrance: "Wangian",
    shoes: "Kasut",
    bags: "Beg",
  },

  // ---- Promotions ------------------------------------------------------------
  promotions: {
    eyebrow: "Tawaran",
    title: "Promosi minggu ini",
    endsAt: "Sah sehingga {date}",
    noEndDate: "Sambil stok masih ada",
    empty: "Tiada promosi buat masa ini — singgah lagi nanti ye!",
    badges: {
      bundle: "Pakej Jimat",
      discount: "Diskaun",
      new: "Baru",
      freeshipping: "Percuma Poslaju",
    },

    // Teks setiap kad promosi. Key MESTI sama dengan `id` item dalam
    // data/promotions.js (staff tambah id baharu di sana + teks di sini).
    items: {
      "glow-bundle": {
        title: "Pakej Mula Berseri",
        text: "Toner + serum + pelembap dalam satu set — jimat RM30 bila beli sekali gus.",
      },
      "lipstick-sale": {
        title: "Gincel Velvet — Diskaun 20%",
        text: "Gincel matte terlaris kami, kini dengan harga mesra. Warna terhad je!",
      },
      "bag-month": {
        title: "Beg Pilihan Bulan Ini",
        text: "Percuma penghantaran dalam Semenanjung Malaysia untuk beg pilihan bulan ini.",
      },
    },
  },

  // ---- Featured products -------------------------------------------------------
  featured: {
    eyebrow: "Produk Terlaris",
    title: "Kegemaran pelanggan kami",
    viewAll: "Lihat semua produk",
    bestSeller: "Terlaris",
    currencySymbol: "RM",
  },

  // ---- Footer --------------------------------------------------------------------
  footer: {
    about:
      "Butik kecantikan yang selesa di Malaysia. Makeup, skincare, kasut dan beg yang dipilih dengan teliti — nasihat mesra yang anda boleh percayai.",
    shopTitle: "Singgah ke kedai",
    hoursTitle: "Waktu operasi",
    contactTitle: "Hubungi kami",
    monThu: "Isnin – Khamis",
    friSat: "Jumaat – Sabtu",
    sunday: "Ahad",
    closed: "Tutup",
    whatsappCta: "Chat dengan kami di WhatsApp",
    followUs: "Ikuti kami",
    copyright: "© {year} Beauteeq by Sarah. Hak cipta terpelihara.",
    madeWith: "Dibuat dengan penuh kasih di Malaysia",
  },

  // ---- Generic ---------------------------------------------------------------
  common: {
    shopNow: "Beli sekarang",
    from: "Mula dari",
  },
};

export default bm;
