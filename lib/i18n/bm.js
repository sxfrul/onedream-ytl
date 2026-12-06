// ==========================================================================
// TERJEMAHAN BAHASA MELAYU (versi BM laman web ini).
// --------------------------------------------------------------------------
// NOTA untuk rakan sepasukan:
//   * Semua teks yang boleh dilihat di laman web disimpan dalam fail ini
//     (dan en.js). Jangan taip ayat terus dalam komponen - tambah "key"
//     di sini supaya kedua-dua bahasa dapatkannya secara automatik.
//   * Nama produk, nama jenama dan harga TIDAK diterjemah; semua itu
//     berada dalam fail data/.
//   * Susunan key dalam fail ini sama dengan en.js supaya senang
//     dibandingkan bersebelahan.
//
// Gaya BM di sini: BM Malaysia yang semula jadi dan mesra - macam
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
    // data/heroSlides.js - slide 0 guna slides[0], dan seterusnya.
    slides: [
      {
        eyebrow: "Musim Baharu",
        title: "Kecantikan yang rasa macam anda",
        text: "Makeup dan skincare dipilih khas untuk cuaca Malaysia - tahan lama, lembut, dan menawan.",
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
        text: "Beg dan kasut yang sepadan - dari klasik hari bekerja hingga gaya hujung minggu.",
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
    // Nota di bawah tile - kedai ada lagi banyak barang daripada laman web
    moreInStore:
      "Dan banyak lagi di kedai - kasut, beg, baju, aksesori dan banyak lagi. Singgah ke kedai kami, atau WhatsApp untuk tanya!",
  },

  // ---- Promotions ------------------------------------------------------------
  promotions: {
    pageOf: "Halaman {n} daripada {total}",
    pageAlt: "Risalah promosi, halaman {n}",
    downloadPdf: "Muat turun PDF",
    eyebrow: "Tawaran",
    title: "Promosi minggu ini",
    endsAt: "Sah sehingga {date}",
    noEndDate: "Sambil stok masih ada",
    empty: "Tiada promosi buat masa ini - singgah lagi nanti ye!",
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
        text: "Toner + serum + pelembap dalam satu set - jimat RM30 bila beli sekali gus.",
      },
      "lipstick-sale": {
        title: "Gincel Velvet - Diskaun 20%",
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
    // Nota data contoh - hanya dipaparkan bila pangkalan data belum disambung
    sampleNote: "Ini produk contoh - stok sebenar kedai akan muncul selepas pangkalan data disambungkan.",
  },

  // ---- Halaman katalog (/makeup, /skincare, ...) --------------------------------
  catalogue: {
    pagination: "Halaman",
    prevPage: "Sebelum",
    nextPage: "Seterusnya",
    pageN: "Halaman {n}",
    // {category} diganti dengan nama kategori
    title: "{category}",
    eyebrow: "Koleksi kami",
    loading: "Memuatkan produk…",
    empty: "Belum ada produk dalam kategori ini - singgah lagi nanti ye!",
    error: "Maaf, produk tak dapat dimuatkan sekarang. Sila muat semula.",
    inStock: "Ada stok",
    lowStock: "Tinggal {count} je!",
    outOfStock: "Stok habis",
    offBadge: "Diskaun {percent}%",
    // Butang pada paparan besar produk
    askWhatsApp: "Tanya / beli melalui WhatsApp",
    closeDialog: "Tutup",
    // Mesej WhatsApp yang sedia terisi untuk sesebuah produk
    waMessage: "Hi! Saya berminat dengan {product} ({price}). Masih ada stok?",
    backToShop: "Kembali ke kedai",
    // Gaya senarai MUJI: breadcrumb, bilangan, penapis, susunan
    home: "Utama",
    itemsCount: "{count} produk",
    filter: "Penapis",
    reset: "Set semula",
    applyFilter: "Guna Penapis",
    sortBy: "Susun mengikut:",
    sortNewest: "Terbaharu",
    sortPriceLow: "Harga: Rendah ke Tinggi",
    sortPriceHigh: "Harga: Tinggi ke Rendah",
    sortNameAZ: "Nama: A ke Z",
    filtersHeading: "Penapis",
    brandFilter: "Jenama",
    priceFilter: "Harga (RM)",
    priceFrom: "Dari",
    priceTo: "Hingga",
    allBrands: "Semua jenama",
    availability: "Ketersediaan",
    inStockOnly: "Ada stok sahaja",
    noResults: "Tiada produk sepadan dengan penapis anda.",
    clearFilters: "Buang penapis",
    notFound: "Maaf, produk itu tidak dijumpai - mungkin sudah ditarik balik.",
    description: "Keterangan",
    noDescription: "Belum ada keterangan untuk produk ini.",
  },

  // ---- Halaman cuba warna (/tryon) ------------------------------------------
  tryon: {
    eyebrow: "Cuba warna secara maya",
    title: "Cuba warna gincel",
    // Versi pendek untuk butang di halaman utama
    ctaShort: "Cuba warna di muka anda",
    intro: "Halakan kamera ke muka anda dan tekan satu warna - terus nampak di bibir anda!",
    privacyNote: "Video kamera kekal di peranti anda - tiada apa-apa dimuat naik atau disimpan.",
    // Butang untuk mulakan kamera
    startCamera: "Buka kamera",
    startingCamera: "Sedang membuka kamera…",
    stopCamera: "Tutup kamera",
    cameraHint: "Benarkan akses kamera bila pelayar anda tanya.",
    // Keadaan ralat
    cameraDenied:
      "Akses kamera disekat. Anda boleh benarkannya di bar alamat pelayar (ikon kamera) dan cuba lagi.",
    cameraUnavailable:
      "Tiada kamera dikesan pada peranti ini. Tak apa - anda tetap boleh layari warna di bawah dan tanya kami pasal mana-mana.",
    modelLoading: "Memuatkan enjin cuba warna… (beberapa saat, sekali sahaja)",
    trackingLost: "Mencari muka anda… rapatkan sedikit ke kamera ye.",
    // Pemilih warna
    pickShade: "Pilih warna",
    // CTA WhatsApp - {shade} ialah nama warna
    askAboutShade: "Tanya pasal warna ini",
    waMessage: "Hi! Saya cuba warna {shade} di laman web anda - masih ada stok?",
    noShadeSelected: "Tekan satu warna untuk cuba",
  },

  // ---- Halaman carian (/search) ---------------------------------------------
  search: {
    title: "Cari",
    eyebrow: "Cari yang anda suka",
    placeholder: "Cari produk…",
    // {count} diganti dengan jumlah hasil
    resultsCount: "{count} produk dijumpai",
    resultsCountOne: "1 produk dijumpai",
    noResults: "Tiada produk dijumpai untuk “{query}”",
    noResultsHint: "Semak ejaan, atau cuba perkataan yang lebih pendek.",
    startTyping: "Taip untuk cari produk kami",
    tryCategories: "Layari kategori pula",
  },

  // ---- Halaman staf (/admin) -------------------------------------------------------
  admin: {
    // Skrin log masuk
    loginTitle: "Log masuk staf",
    loginIntro: "Urus produk, harga dan stok kedai.",
    emailLabel: "Emel",
    passwordLabel: "Kata laluan",
    loginButton: "Log masuk",
    loggingIn: "Sedang log masuk…",
    logout: "Log keluar",
    invalidLogin: "Emel atau kata laluan salah. Cuba lagi ye.",
    notConfirmed: "Akaun staf ini belum disahkan. Minta ketua pasukan sahkan di Supabase (Authentication → Users).",
    notConfigured:
      "Pangkalan data belum disediakan. Ikut SUPABASE-SETUP.md dulu (ketua pasukan buat sekali sahaja).",

    // Senarai produk
    title: "Pengurusan produk",
    addProduct: "+ Tambah produk",
    searchPlaceholder: "Cari ikut nama atau jenama…",
    filterAll: "Semua kategori",
    tableProduct: "Produk",
    tableCategory: "Kategori",
    tablePrice: "Harga",
    tableStock: "Stok",
    tableStatus: "Status",
    tableActions: "Tindakan",
    edit: "Sunting",
    delete: "Padam",
    hidden: "Disembunyi",
    visible: "Dipaparkan",
    deleteConfirm: "Padam “{name}” secara kekal? Tak boleh buat asal selepas ini.",
    lastUpdated: "Dikemas kini pada {date}",
    noProducts: "Belum ada produk - tekan “+ Tambah produk” untuk mula.",
    loadError: "Produk tak dapat dimuatkan. Semak sambungan internet dan cuba lagi.",
    retry: "Cuba lagi",

    // Borang tambah / sunting
    formTitleNew: "Tambah produk",
    formTitleEdit: "Sunting produk",
    formSubtitle: "Maklumat utama untuk terangkan dan paparkan produk anda.",
    coverBadge: "Kover",
    visibilityTitle: "Keterlihatan",
    visibilityText: "Anda boleh ubah keterlihatan produk ini untuk pelanggan",
    visibilityHidden: "Tersembunyi",
    fieldName: "Nama produk",
    fieldBrand: "Jenama",
    fieldCategory: "Kategori",
    fieldPrice: "Harga (RM)",
    fieldSalePrice: "Harga jualan (RM)",
    fieldSalePriceHint: "Pilihan - harga yang pelanggan bayar semasa diskaun. Kosongkan jika tiada diskaun. Contoh: harga RM4.00, jualan RM3.99.",
    fieldDiscount: "Diskaun (%)",
    fieldStock: "Kuantiti stok",
    fieldImage: "Gambar",
    fieldImageUpload: "Muat naik gambar",
    fieldImageOr: "atau tampal pautan gambar",
    fieldImagePreview: "Pratonton gambar",
    fieldBestSeller: "Paparkan sebagai Terlaris di halaman utama",
    fieldActive: "Paparkan di kedai",
    fieldAltEn: "Penerangan gambar (Inggeris)",
    fieldAltBm: "Penerangan gambar (BM)",
    fieldDesc: "Penerangan",
    // Pratonton harga diskaun secara langsung sambil menaip
    pricePreview: "Pelanggan bayar: {price}",
    save: "Simpan",
    saving: "Menyimpan…",
    cancel: "Batal",
    // Mesej pengesahan yang mesra
    errName: "Sila masukkan nama produk.",
    errPrice: "Sila masukkan harga melebihi RM0.",
    errSalePrice: "Harga jualan mesti lebih daripada RM0 dan tidak boleh melebihi harga biasa.",
    errStock: "Sila masukkan kuantiti stok (0 atau lebih).",
    errSave: "Gagal menyimpan. Sila cuba lagi.",
    // Pengesahan tambahan sebelum padam
    confirmDelete: "Padam",
    keepProduct: "Simpan produk",
    // ---- UI admin bersama (borang, pemuatan, maklum balas) ----
    optional: "pilihan",
    requiredLegend: "Medan bertanda * wajib diisi.",
    fixErrors: "Sila betulkan {n} medan yang ditanda sebelum menyimpan.",
    fixErrorsShort: "Sila betulkan medan yang ditanda sebelum menyimpan.",
    nothingChanged: "Tiada perubahan lagi",
    unsavedConfirm: "Ada perubahan yang belum disimpan. Buang perubahan?",
    discard: "Buang",
    keepEditing: "Terus sunting",
    close: "Tutup",
    saveChanges: "Simpan perubahan",
    createProduct: "Tambah produk",
    addedProduct: "Produk ditambah",
    savedProduct: "Produk disimpan",
    deletedProduct: "“{name}” dipadam",
    saved: "Disimpan",
    deleted: "Dipadam",
    deleting: "Memadam…",
    actionFailed: "Tak berjaya. Sila cuba lagi.",
    loading: "Memuatkan…",
    sessionExpired: "Sesi anda telah tamat. Sila log masuk semula.",
    uploading: "Memuat naik…",
    replacePhoto: "Tukar gambar",
    removePhoto: "Buang",
    photoHint: "JPG, PNG atau WebP, maksimum 5 MB.",
    errImage: "Sila muat naik gambar produk.",
    errImageType: "Sila pilih gambar JPG, PNG atau WebP.",
    errImageSize: "Gambar terlalu besar - sila pilih yang kurang daripada 5 MB.",
    errUpload: "Muat naik gagal. Sila cuba lagi.",
    salePriceNeedsPrice: "Masukkan harga biasa dahulu.",
    resultsCount: "Memaparkan {shown} daripada {total} produk",
    noMatches: "Tiada produk yang sepadan dengan carian anda.",
    clearFilters: "Kosongkan carian & penapis",
    stockOut: "Habis",
    stockLow: "Rendah",
    hide: "Sembunyikan",
    show: "Paparkan",
    showPassword: "Tunjuk",
    hidePassword: "Sorok",
  },

  // ---- Pentadbiran promosi (tab Promosi di /admin) ------------------------------
  promoAdmin: {
    // Muat naik risalah (PDF)
    flyerIntro: "Muat naik risalah promosi anda sebagai PDF (dari Canva, PowerPoint, Word…). Setiap halaman dipaparkan sebagai slaid di bahagian promosi halaman utama. Muat naik baharu akan menggantikan risalah lama.",
    noFlyer: "Belum ada risalah - bahagian promosi disembunyikan di halaman utama.",
    flyerRules: "PDF sahaja, maksimum 20 MB dan {pages} halaman.",
    uploadFlyer: "Muat naik risalah (PDF)",
    replaceFlyer: "Tukar risalah",
    removeFlyer: "Buang risalah",
    viewPdf: "Lihat PDF",
    flyerMeta: "{pages} halaman · dimuat naik {date}",
    flyerMetaOne: "1 halaman · dimuat naik {date}",
    readingPdf: "Membaca PDF…",
    preparingPage: "Menyediakan halaman {n} daripada {total}…",
    uploadingFile: "Memuat naik {n} daripada {total}…",
    keepTabOpen: "Biarkan tab ini terbuka sehingga selesai.",
    flyerUploaded: "Risalah dimuat naik - kini dipaparkan di halaman utama",
    flyerRemoved: "Risalah dibuang",
    removeConfirm: "Buang risalah? Bahagian promosi akan disembunyikan di halaman utama sehingga anda memuat naik yang baharu.",
    errNotPdf: "Sila pilih fail PDF.",
    errPdfSize: "PDF terlalu besar - sila kekalkan di bawah 20 MB.",
    errPdfPages: "PDF ini terlalu banyak halaman - maksimum {max} halaman.",
    errPdfPassword: "PDF ini dilindungi kata laluan. Sila simpan salinan tanpa kata laluan.",
    errPdfUnreadable: "PDF ini tidak dapat dibaca. Cuba eksport semula.",
    errFlyerUpload: "Muat naik gagal. Sila semak sambungan dan cuba lagi.",
    // Label tab
    tabTitle: "Promosi",

    // Senarai
    title: "Promosi",
    intro: "Bahagian promosi di halaman utama. Umumkan jualan sendiri - tak perlu programmer.",
    add: "+ Tambah promosi",
    empty: "Belum ada promosi - halaman utama guna kandungan sedia ada. Tambah satu untuk menggantikannya.",
    moveUp: "Naikkan",
    moveDown: "Turunkan",
    deleteConfirm: "Padam promosi ini secara kekal?",
    keep: "Kekalkan",

    // Borang
    formTitleNew: "Tambah promosi",
    formTitleEdit: "Sunting promosi",
    fieldTitle: "Tajuk",
    fieldText: "Penerangan",
    fieldImage: "Foto",
    fieldImageHint: "Foto lebar paling sesuai. Ia dipaparkan di halaman utama.",
    fieldBadge: "Lencana",
    fieldEndsAt: "Tarikh tamat",
    fieldEndsAtHint: "Pilihan - kosong bermaksud \"sambil stok masih ada\".",
    fieldActive: "Paparkan di halaman utama",
    errTitle: "Sila masukkan tajuk.",
    errImage: "Sila muat naik foto.",
    formSubtitle: "Dipaparkan di bahagian promosi halaman utama.",
    fieldTextHint: "Satu baris ringkas.",
    errEndsPast: "Tarikh tamat tidak boleh pada masa lalu.",
    expired: "Tamat",
    clearDate: "Kosongkan",
    save: "Simpan",
    cancel: "Batal",
  },

  // ---- Pentadbiran banner (tab Banner di /admin) -------------------------------
  banners: {
    defaultSlideBadge: "Sentiasa pertama",
    defaultSlideTitle: "Slaid lalai - “{title}” dengan butang {button}",
    defaultSlideNote: "Terbina dalam laman. Ia sentiasa dipaparkan dahulu, sebelum banner anda, dan tidak boleh disunting atau dipadam.",
    emptyAfterDefault: "Belum ada banner anda sendiri - tekan “+ Tambah banner” untuk menambah selepas slaid lalai.",
    // Label tab di halaman admin
    tabTitle: "Banner",
    tabProducts: "Produk",

    // Senarai
    title: "Banner utama",
    intro: "Foto besar di bahagian atas halaman utama. Tukar ikut musim - contohnya Raya dan Gawai.",
    addBanner: "+ Tambah banner",
    empty: "Belum ada banner - halaman utama guna foto sedia ada. Tambah banner untuk menggantikannya.",
    bannerImage: "Foto",
    bannerLink: "Tujuan (bila ditekan)",
    bannerStatus: "Status",
    bannerOrder: "Susunan",
    bannerActions: "Tindakan",
    moveUp: "Naikkan",
    moveDown: "Turunkan",
    deleteConfirm: "Padam banner ini secara kekal?",

    // Borang
    formTitleNew: "Tambah banner",
    formTitleEdit: "Sunting banner",
    formSubtitle: "Foto besar di bahagian atas halaman utama.",
    coverBadge: "Kover",
    visibilityText: "Banner tersembunyi kekal disimpan untuk musim depan - halaman utama sahaja langkaukannya.",
    fieldImage: "Foto banner",
    fieldImageHint: "Foto lebar paling sesuai (contoh 1600×900). Ia akan penuhi seluruh banner.",
    fieldLink: "Ke mana banner ini pergi bila ditekan?",
    linkOptions: {
      makeup: "Halaman Makeup",
      skincare: "Halaman Skincare",
      fragrance: "Halaman Wangian",
      bags: "Halaman Beg",
      promotions: "Bahagian Promosi",
      tryon: "Halaman cuba warna",
      home: "Halaman utama",
      custom: "Pautan lain…",
    },
    fieldCustomLink: "Pautan tersuai",
    fieldCustomLinkHint: "Hanya untuk “Pautan lain” - contohnya pautan WhatsApp atau laman web luar.",
    fieldActive: "Paparkan banner ini di halaman utama",
    errImage: "Sila muat naik foto banner.",
    errLink: "Sila pilih tujuan banner.",
    errLinkEmpty: "Sila masukkan pautan.",
    errLinkFormat: "Pautan mesti bermula dengan / (halaman di laman ini) atau https://",
    save: "Simpan",
    cancel: "Batal",
  },

  // ---- Footer --------------------------------------------------------------------
  footer: {
    about:
      "Butik kecantikan yang selesa di Malaysia. Makeup, skincare, kasut dan beg yang dipilih dengan teliti - nasihat mesra yang anda boleh percayai.",
    shopTitle: "Singgah ke kedai",
    hoursTitle: "Waktu operasi",
    contactTitle: "Hubungi kami",
    // Label hari untuk senarai waktu operasi
    monSat: "Isnin - Sabtu",
    sunday: "Ahad",
    closed: "Tutup",
    whatsappCta: "Chat dengan kami di WhatsApp",
    followUs: "Ikuti kami",
    copyright: "© {year} Beauteeq by Sarah. Hak cipta terpelihara.",
    madeWith: "Dibuat dengan penuh kasih di Malaysia",
  },

  // ---- Troli + tempahan (/cart) -----------------------------------------------
  cart: {
    // Ikon header + halaman
    cartTitle: "Troli anda",
    cartEmpty: "Troli anda kosong.",
    cartEmptyHint: "Layari produk kami dan tekan \"Masuk troli\".",
    browseProducts: "Layari produk",
    removeItem: "Buang",
    quantity: "Kuantiti",
    increaseQty: "Tambah satu",
    decreaseQty: "Kurangkan satu",
    // {count} item dalam troli
    itemCount: "{count} item",
    itemCountOne: "1 item",
    total: "Jumlah",

    // Butang masuk troli
    addToCart: "Masuk troli",
    added: "Ditambah!",

    // Tempahan (ambil di kedai sahaja buat masa ini)
    checkoutTitle: "Buat tempahan",
    nameLabel: "Nama anda *",
    phoneLabel: "Nombor telefon (WhatsApp) *",
    phoneHint: "Kami akan WhatsApp anda bila tempahan sedia untuk diambil.",
    pickupLabel: "Ambil di kedai kami",
    // Pilihan bayaran semasa tempahan
    paymentTitle: "Bagaimana anda mahu membayar?",
    payInStore: "Bayar di kedai",
    payInStoreHint: "Tunai atau QR di kaunter bila datang ambil.",
    payViaWhatsapp: "Bayar melalui WhatsApp",
    payViaWhatsappHint: "Kami hantar kod QR di WhatsApp - bayar dalam talian, kemudian datang ambil.",
    placeOrder: "Hantar tempahan",
    placing: "Sedang menghantar…",
    errName: "Sila masukkan nama anda.",
    errPhone: "Sila masukkan nombor telefon yang sah.",
    errSubmit: "Tempahan gagal dihantar. Cuba lagi, atau WhatsApp kami terus.",
    // Masalah stok dikesan semasa tempahan
    stockProblemTitle: "Sesetengah item baru sahaja habis dijual:",
    stockProblemGone: " - habis dijual",
    stockProblemLeft: " - tinggal {count} sahaja",
    stockProblemHint: "Kurangkan kuantiti dalam troli (atau buang item itu), kemudian hantar tempahan semula.",

    // Skrin pengesahan selepas tempahan
    orderPlacedTitle: "Tempahan diterima!",
    scanToPay: "Imbas kod QR untuk membuat pembayaran",
    sendProofHint: "Selepas membayar, tekan butang di bawah dan hantar bukti pembayaran anda melalui WhatsApp.",
    sendProofButton: "Hantar bukti pembayaran",
    // {id} = nombor tempahan
    orderPlacedText: "Tempahan #{id} anda sudah kami terima. Kami akan WhatsApp anda di {phone} bila sudah sedia untuk diambil.",
    pickupAt: "Ambil di:",
    newOrder: "Buat tempahan baharu",
    // Butang besar selepas tempahan: buka WhatsApp untuk bayaran
    continueToPayment: "Teruskan bayaran",
    // Pilihan penghantaran semasa tempahan
    deliveryTitle: "Penghantaran",
    deliveryPickup: "Ambil di kedai kami - PERCUMA",
    deliveryPickupHint: "Ambil di Plaza Simanggang semasa waktu operasi.",
    deliverySriAman: "Hantar dalam Sri Aman - RM5",
    deliverySriAmanHint: "Dalam radius 5km dari kedai.",
    deliverySarawak: "Pos dalam Sarawak - RM10",
    deliverySarawakHint: "Maksimum 3 item bagi setiap tempahan.",
    deliveryPeninsular: "Pos ke Semenanjung Malaysia & Sabah - RM15",
    deliveryPeninsularHint: "Maksimum 2 item bagi setiap tempahan.",
    deliveryWhatsapp: "Kawasan lain / atur di WhatsApp - tambahan pos",
    deliveryWhatsappHint: "Kami akan maklumkan kos pos kepada anda di WhatsApp.",
    // {fee} = yuran penghantaran
    deliveryFee: "Yuran penghantaran",
    grandTotal: "Jumlah bayaran",
    // {max} = had, {count} = item dalam troli
    deliveryItemCap: "Pilihan penghantaran ini had {max} item sahaja - troli anda ada {count}. Sila kurangkan item atau pilih pilihan lain.",
    addressLabel: "Alamat penghantaran *",
    addressPlaceholder: "No rumah, jalan, taman/kampung, bandar, poskod",
    errAddress: "Sila masukkan alamat penghantaran anda.",
    // Label pendek penghantaran untuk kad tempahan admin
    deliveryPickupShort: "Ambil di kedai",
    deliverySriAmanShort: "Hantar dalam Sri Aman",
    deliverySarawakShort: "Pos dalam Sarawak",
    deliveryPeninsularShort: "Pos: Semenanjung/Sabah",
    deliveryWhatsappShort: "Pos diatur melalui WhatsApp",
  },

  // ---- Tempahan (tab Tempahan di admin) --------------------------------------------
  orders: {
    // Label tab
    tabTitle: "Tempahan",
    title: "Tempahan",
    intro: "Tempahan pelanggan masuk di sini. Sahkan dulu, kemudian tandakan selesai bila sudah diambil.",
    empty: "Belum ada tempahan. Bila pelanggan buat tempahan di laman web, ia akan muncul di sini.",
    emptyAction: "Tiada tempahan menunggu - semua sudah selesai! 👍",
    orderId: "Tempahan",
    customer: "Pelanggan",
    items: "Item",
    total: "Jumlah",
    status: "Status",
    placedAt: "Masa",
    // Seksyen halaman
    needsActionTitle: "Menunggu tindakan",
    finishedTitle: "Sudah selesai",
    // Pil status
    statusNew: "Baharu",
    statusConfirmed: "Disahkan",
    statusCompleted: "Selesai",
    statusCancelled: "Dibatalkan",
    // Tindakan besar (satu butang satu-satu masa)
    bigConfirm: "Sahkan tempahan",
    bigPickedUp: "Sudah diambil ✓",
    // Tindakan kecil
    confirm: "Sahkan",
    markCompleted: "Tanda selesai",
    cancelOrder: "Batal",
    cancelConfirm: "Batalkan tempahan ini? Pelanggan akan dapat mesej WhatsApp.",
    keepOrder: "Kekalkan tempahan",
    // Padam tempahan selesai/dibatalkan (bersihkan senarai)
    deleteOrder: "Padam",
    // Pengesahan harga pada kad tempahan
    priceNow: "semasa",
    priceChangedHint: "Harga produk berubah selepas tempahan ini dibuat - harga semasa kedai ditunjukkan dalam kurungan. Jumlah tempahan guna harga masa tempahan dibuat.",
    deleteConfirm: "Padam tempahan ini secara kekal? Mesej kepada pelanggan sudah dihantar.",
    deletedToast: "Tempahan dipadam",
    // Butiran
    viewDetails: "Butiran",
    closeDetails: "Tutup",
    paymentMethod: "Bayaran",
    paymentInStore: "Bayar di kedai",
    paymentViaWhatsapp: "Bayar melalui WhatsApp",
    // Arahan bayaran dalam kad
    chipSendQr: "Hantar QR dulu",
    chipPaidAtStore: "Bayar di kaunter",
    // Amaran bunyi bila ada tempahan baharu
    newOrderSound: "Amaran tempahan baharu",
    soundHint: "Biar tab ini terbuka - bunyi loceng akan berbunyi bila ada tempahan baharu.",
    refresh: "Muat semula",
    newOrderToast: "🔔 Tempahan baharu diterima - lihat tab Tempahan",
    // Mesej WhatsApp kepada pelanggan (staf tekan hantar).
    // Dibina dalam kod dengan baris baru supaya jelas dalam chat.
    sendWhatsApp: "WhatsApp pelanggan",
    sentHint: "Tekan untuk hantar mesej WhatsApp kepada pelanggan",
  },

  // ---- Generic ---------------------------------------------------------------
  common: {
    shopNow: "Beli sekarang",
    from: "Mula dari",
  },
};

export default bm;
