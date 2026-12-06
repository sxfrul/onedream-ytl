// ==========================================================================
// ENGLISH translations for the whole site.
// --------------------------------------------------------------------------
// RULES for teammates:
//   * ALL visible text on the site lives in this file (and bm.js).
//     Never type real words directly into a component - add a key here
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
    // data/heroSlides.js - slide 0 uses slides[0], and so on.
    slides: [
      {
        eyebrow: "New Season",
        title: "Beauty that feels like you",
        text: "Makeup and skincare handpicked for our Malaysian weather - long-lasting, gentle, lovely.",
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
        text: "Bags and shoes chosen to match - from workday classics to weekend statements.",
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
    // Hint shown under the tiles - the shop has more than the site shows yet
    moreInStore:
      "Plus much more in-store - shoes, bags, clothes, accessories & little surprises. Come visit us, or WhatsApp to ask!",
  },

  // ---- Promotions ------------------------------------------------------------
  promotions: {
    pageOf: "Page {n} of {total}",
    pageAlt: "Promotion flyer, page {n}",
    downloadPdf: "Download PDF",
    eyebrow: "Deals",
    title: "This week's promotions",
    // "Valid until 30 Nov" style line on each promo card
    endsAt: "Valid until {date}",
    noEndDate: "While stocks last",
    empty: "No promotions right now - check back soon!",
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
        text: "Toner + serum + moisturiser as a set - save RM30 when you buy them together.",
      },
      "lipstick-sale": {
        title: "Velvet Lipstick - 20% Off",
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
    // Live-data note shown only when the database isn't configured yet
    sampleNote: "Showing sample products - the shop's real stock appears once the database is connected.",
  },

  // ---- Catalogue pages (/makeup, /skincare, ...) -------------------------------
  catalogue: {
    pagination: "Pages",
    prevPage: "Previous",
    nextPage: "Next",
    pageN: "Page {n}",
    // {category} is filled with the category's display name
    title: "{category}",
    eyebrow: "Our collection",
    loading: "Loading products…",
    empty: "No products in this category yet - check back soon!",
    error: "Sorry, we couldn't load products right now. Please refresh.",
    inStock: "In stock",
    lowStock: "Only {count} left!",
    outOfStock: "Out of stock",
    offBadge: "{percent}% off",
    // The button on a product's enlarged view
    askWhatsApp: "Ask / order via WhatsApp",
    closeDialog: "Close",
    // Prefilled WhatsApp message for a product
    waMessage: "Hi! I'd like to ask about {product} ({price}). Is it available?",
    backToShop: "Back to shop",
    // MUJI-style listing layout: breadcrumb, count, filters, sort
    home: "Home",
    itemsCount: "{count} items",
    filter: "Filter",
    reset: "Reset",
    applyFilter: "Apply Filter",
    sortBy: "Sort by:",
    sortNewest: "Newest",
    sortPriceLow: "Price: Low to High",
    sortPriceHigh: "Price: High to Low",
    sortNameAZ: "Name: A to Z",
    filtersHeading: "Filters",
    brandFilter: "Brand",
    priceFilter: "Price (RM)",
    priceFrom: "From",
    priceTo: "To",
    allBrands: "All brands",
    availability: "Availability",
    inStockOnly: "In stock only",
    noResults: "No products match your filters.",
    clearFilters: "Clear filters",
    notFound: "Sorry, we couldn't find that product - it may have been removed.",
    description: "Description",
    noDescription: "No description set for this item yet.",
  },

  // ---- Try-on page (/tryon) -------------------------------------------------
  tryon: {
    eyebrow: "Virtual try-on",
    title: "Try lipstick shades",
    // Short version on the landing page button
    ctaShort: "Try shades on your face",
    intro: "Point your camera at your face and tap a shade - see it on your lips instantly.",
    privacyNote: "Your camera feed stays on your device - nothing is uploaded or saved.",
    // Button that starts the camera
    startCamera: "Start camera",
    startingCamera: "Starting camera…",
    stopCamera: "Stop camera",
    cameraHint: "Allow camera access when your browser asks.",
    // Error states
    cameraDenied:
      "Camera access was blocked. You can allow it in your browser's address bar (camera icon) and try again.",
    cameraUnavailable:
      "No camera found on this device. You can still browse our shades below and ask us about any of them.",
    modelLoading: "Loading the try-on engine… (a few seconds, once per visit)",
    trackingLost: "Looking for your face… move a little closer to the camera.",
    // Shade picker
    pickShade: "Pick a shade",
    // WhatsApp CTA - {shade} is the shade name
    askAboutShade: "Ask about this shade",
    waMessage: "Hi! I tried the {shade} shade on your website - is it in stock?",
    noShadeSelected: "Tap a shade to try it on",
  },

  // ---- Search page (/search) ------------------------------------------------
  search: {
    title: "Search",
    eyebrow: "Find your match",
    placeholder: "Search products…",
    // {count} is filled with the number of results
    resultsCount: "{count} products found",
    resultsCountOne: "1 product found",
    noResults: "No products found for “{query}”",
    noResultsHint: "Check the spelling, or try a shorter word.",
    startTyping: "Type to search our products",
    tryCategories: "Browse categories instead",
  },

  // ---- Admin page (/admin) --------------------------------------------------------
  admin: {
    // Login screen
    loginTitle: "Staff login",
    loginIntro: "Manage the shop's products, prices and stock.",
    emailLabel: "Email",
    passwordLabel: "Password",
    loginButton: "Log in",
    loggingIn: "Logging in…",
    logout: "Log out",
    invalidLogin: "Wrong email or password. Please try again.",
    notConfirmed: "This staff account isn't confirmed yet. Ask the team lead to confirm it in Supabase (Authentication → Users).",
    notConfigured:
      "The database isn't set up yet. Follow SUPABASE-SETUP.md first (the team leader does this once).",

    // Product list
    title: "Admin Dashboard",
    addProduct: "+ Add product",
    searchPlaceholder: "Search by name or brand…",
    filterAll: "All categories",
    tableProduct: "Product",
    tableCategory: "Category",
    tablePrice: "Price",
    tableStock: "Stock",
    tableStatus: "Status",
    tableActions: "Actions",
    edit: "Edit",
    delete: "Delete",
    hidden: "Hidden",
    visible: "Visible",
    deleteConfirm: "Delete “{name}” permanently? This cannot be undone.",
    lastUpdated: "Last updated {date}",
    noProducts: "No products yet - tap “+ Add product” to create your first one.",
    loadError: "Couldn't load products. Check your connection and try again.",
    retry: "Try again",

    // Add / edit form
    formTitleNew: "Add a product",
    formTitleEdit: "Edit product",
    formSubtitle: "Key info to describe and display your product.",
    coverBadge: "Cover",
    visibilityTitle: "Visibility",
    visibilityText: "You can change the visibility of this product for customers",
    visibilityHidden: "Hidden",
    fieldName: "Product name",
    fieldBrand: "Brand",
    fieldCategory: "Category",
    fieldPrice: "Price (RM)",
    fieldSalePrice: "Sale price (RM)",
    fieldSalePriceHint: "Optional - the price customers pay during a discount. Leave empty for no discount. Example: price RM4.00, sale RM3.99.",
    fieldDiscount: "Discount (%)",
    fieldStock: "Stock quantity",
    fieldImage: "Photo",
    fieldImageUpload: "Upload photo",
    fieldImageOr: "or paste an image link",
    fieldImagePreview: "Photo preview",
    fieldBestSeller: "Show as Best Seller on the homepage",
    fieldActive: "Visible in the shop",
    fieldAltEn: "Photo description (English)",
    fieldAltBm: "Photo description (BM)",
    fieldDesc: "Description",
    // Live preview of the discounted price while typing
    pricePreview: "Customers pay: {price}",
    save: "Save",
    saving: "Saving…",
    cancel: "Cancel",
    // Friendly validation messages
    errName: "Please enter a product name.",
    errPrice: "Please enter a price above RM0.",
    errSalePrice: "The sale price must be above RM0 and not higher than the normal price.",
    errStock: "Please enter how many are in stock (0 or more).",
    errSave: "Saving failed. Please try again.",
    // Extra confirmation for delete
    confirmDelete: "Delete",
    keepProduct: "Keep it",
    // ---- Shared admin UI (forms, loading, feedback) ----
    optional: "optional",
    requiredLegend: "Fields marked * are required.",
    fixErrors: "Please fix the {n} highlighted field(s) before saving.",
    fixErrorsShort: "Please fix the highlighted fields before saving.",
    nothingChanged: "No changes yet",
    unsavedConfirm: "You have unsaved changes. Discard them?",
    discard: "Discard",
    keepEditing: "Keep editing",
    close: "Close",
    saveChanges: "Save changes",
    createProduct: "Add product",
    addedProduct: "Product added",
    savedProduct: "Product saved",
    deletedProduct: "“{name}” deleted",
    saved: "Saved",
    deleted: "Deleted",
    deleting: "Deleting…",
    actionFailed: "That didn't work. Please try again.",
    loading: "Loading…",
    sessionExpired: "Your session has expired. Please log in again.",
    uploading: "Uploading…",
    replacePhoto: "Replace photo",
    removePhoto: "Remove",
    photoHint: "JPG, PNG or WebP, up to 5 MB.",
    errImage: "Please upload a product photo.",
    errImageType: "Please choose a JPG, PNG or WebP image.",
    errImageSize: "That photo is too big - please pick one under 5 MB.",
    errUpload: "Upload failed. Please try again.",
    salePriceNeedsPrice: "Enter the normal price first.",
    resultsCount: "Showing {shown} of {total} products",
    noMatches: "No products match your search.",
    clearFilters: "Clear search & filter",
    stockOut: "Out",
    stockLow: "Low",
    hide: "Hide",
    show: "Show",
    showPassword: "Show",
    hidePassword: "Hide",
  },

  // ---- Promotion admin (Promotions tab in /admin) ----------------------------
  promoAdmin: {
    // Flyer (PDF) upload
    flyerIntro: "Upload your promotion flyer as a PDF (from Canva, PowerPoint, Word…). Each page shows as a slide in the homepage promotions section. A new upload replaces the old flyer.",
    noFlyer: "No flyer yet - the promotions section is hidden on the homepage.",
    flyerRules: "PDF only, up to 20 MB and {pages} pages.",
    uploadFlyer: "Upload flyer (PDF)",
    replaceFlyer: "Replace flyer",
    removeFlyer: "Remove flyer",
    viewPdf: "View PDF",
    flyerMeta: "{pages} pages · uploaded {date}",
    flyerMetaOne: "1 page · uploaded {date}",
    readingPdf: "Reading the PDF…",
    preparingPage: "Preparing page {n} of {total}…",
    uploadingFile: "Uploading {n} of {total}…",
    keepTabOpen: "Keep this tab open until it finishes.",
    flyerUploaded: "Flyer uploaded - it's live on the homepage",
    flyerRemoved: "Flyer removed",
    removeConfirm: "Remove the flyer? The promotions section will be hidden on the homepage until you upload a new one.",
    errNotPdf: "Please choose a PDF file.",
    errPdfSize: "That PDF is too big - please keep it under 20 MB.",
    errPdfPages: "That PDF has too many pages - please keep it to {max} pages or fewer.",
    errPdfPassword: "That PDF is password-protected. Please save a copy without a password.",
    errPdfUnreadable: "That PDF couldn't be read. Try exporting it again.",
    errFlyerUpload: "Upload failed. Please check your connection and try again.",
    // Tab label
    tabTitle: "Promotions",

    // List
    title: "Promotions",
    intro: "The promotions section on the homepage. Announce a sale yourself - no programmer needed.",
    add: "+ Add promotion",
    empty: "No promotions yet - the homepage shows its default content. Add one to take over.",
    moveUp: "Move up",
    moveDown: "Move down",
    deleteConfirm: "Delete this promotion permanently?",
    keep: "Keep it",

    // Form
    formTitleNew: "Add a promotion",
    formTitleEdit: "Edit promotion",
    fieldTitle: "Title",
    fieldText: "Description",
    fieldImage: "Photo",
    fieldImageHint: "A wide photo works best. It shows on the homepage.",
    fieldBadge: "Badge",
    fieldEndsAt: "End date",
    fieldEndsAtHint: "Optional - empty means \"while stocks last\".",
    fieldActive: "Show on the homepage",
    errTitle: "Please enter a title.",
    errImage: "Please upload a photo.",
    formSubtitle: "Shown in the promotions section of the homepage.",
    fieldTextHint: "One short line.",
    errEndsPast: "The end date can't be in the past.",
    expired: "Ended",
    clearDate: "Clear",
    save: "Save",
    cancel: "Cancel",
  },

  // ---- Banner admin (Banners tab in /admin) -----------------------------------
  banners: {
    defaultSlideBadge: "Always first",
    defaultSlideTitle: "Default slide - “{title}” with the {button} button",
    defaultSlideNote: "Built into the site. It always shows first, before your banners, and can't be edited or removed.",
    emptyAfterDefault: "No banners of your own yet - tap “+ Add banner” to add one after the default slide.",
    // Tab labels in the admin page
    tabTitle: "Banners",
    tabProducts: "Products",

    // List
    title: "Hero banners",
    intro: "The big photos at the top of the homepage. Change them for seasons like Hari Raya and Gawai.",
    addBanner: "+ Add banner",
    empty: "No banners yet - the homepage shows its default photos. Add a banner to take over.",
    bannerImage: "Photo",
    bannerLink: "Goes to (when tapped)",
    bannerStatus: "Status",
    bannerOrder: "Order",
    bannerActions: "Actions",
    moveUp: "Move up",
    moveDown: "Move down",
    deleteConfirm: "Delete this banner permanently?",

    // Form
    formTitleNew: "Add a banner",
    formTitleEdit: "Edit banner",
    formSubtitle: "The big photos at the top of the homepage.",
    coverBadge: "Cover",
    visibilityText: "Hidden banners stay saved for next season - the homepage just skips them.",
    fieldImage: "Banner photo",
    fieldImageHint: "A wide photo works best (like 1600×900). It fills the whole banner.",
    fieldLink: "Where does the banner go when tapped?",
    linkOptions: {
      makeup: "Makeup page",
      skincare: "Skincare page",
      fragrance: "Fragrance page",
      bags: "Bags page",
      promotions: "Promotions section",
      tryon: "Try-on page",
      home: "Homepage",
      custom: "Other link…",
    },
    fieldCustomLink: "Custom link",
    fieldCustomLinkHint: "Only needed for “Other link” - e.g. a WhatsApp link or an outside website.",
    fieldActive: "Show this banner on the homepage",
    errImage: "Please upload a banner photo.",
    errLink: "Please choose where the banner goes.",
    errLinkEmpty: "Please enter a link.",
    errLinkFormat: "Links must start with / (a page on this site) or https://",
    save: "Save",
    cancel: "Cancel",
  },

  // ---- Footer --------------------------------------------------------------------
  footer: {
    // Short one-liner about the shop under the logo
    about:
      "A cosy beauty boutique in Malaysia. Carefully chosen makeup, skincare, shoes and bags - with friendly advice you can trust.",
    shopTitle: "Visit us",
    hoursTitle: "Opening hours",
    contactTitle: "Get in touch",
    // Day labels used in the opening hours list
    monSat: "Mon - Sat",
    sunday: "Sunday",
    closed: "Closed",
    whatsappCta: "Chat with us on WhatsApp",
    followUs: "Follow us",
    copyright: "© {year} Beauteeq by Sarah. All rights reserved.",
    madeWith: "Made with love in Malaysia",
  },

  // ---- Cart + checkout (/cart) ------------------------------------------------
  cart: {
    // Header icon + page
    cartTitle: "Your cart",
    cartEmpty: "Your cart is empty.",
    cartEmptyHint: "Browse our products and tap \"Add to cart\".",
    browseProducts: "Browse products",
    removeItem: "Remove",
    quantity: "Qty",
    increaseQty: "Add one more",
    decreaseQty: "Remove one",
    // {count} items in the cart
    itemCount: "{count} items",
    itemCountOne: "1 item",
    total: "Total",

    // Add-to-cart button (cards + product page)
    addToCart: "Add to cart",
    added: "Added!",

    // Checkout (pickup only - no delivery for now)
    checkoutTitle: "Checkout",
    nameLabel: "Your name *",
    phoneLabel: "Phone number (WhatsApp) *",
    phoneHint: "We'll WhatsApp you when your order is ready.",
    pickupLabel: "Pickup at our shop",
    // Payment choice at checkout
    paymentTitle: "How would you like to pay?",
    payInStore: "Pay in the store",
    payInStoreHint: "Cash or QR at the counter when you pick up.",
    payViaWhatsapp: "Pay via WhatsApp",
    payViaWhatsappHint: "We'll send you a QR code on WhatsApp - pay online, then pick up.",
    placeOrder: "Place order",
    placing: "Placing order…",
    errName: "Please enter your name.",
    errPhone: "Please enter a valid phone number.",
    errSubmit: "Couldn't place the order. Please try again, or WhatsApp us directly.",
    // Stock problems found at checkout
    stockProblemTitle: "Some items just sold out:",
    stockProblemGone: " - sold out",
    stockProblemLeft: " - only {count} left",
    stockProblemHint: "Lower the quantity in your cart (or remove the item), then place the order again.",

    // Confirmation screen after ordering
    orderPlacedTitle: "Order received!",
    scanToPay: "Scan the QR code to pay",
    sendProofHint: "After paying, tap the button below and send your payment proof on WhatsApp.",
    sendProofButton: "Send payment proof",
    // {id} = order number
    orderPlacedText: "Your order #{id} is with us. We'll WhatsApp you at {phone} once it's ready for pickup.",
    pickupAt: "Pickup at:",
    newOrder: "Start a new order",
    // The big button after ordering: opens WhatsApp for payment
    continueToPayment: "Continue to payment",
    // Delivery options at checkout
    deliveryTitle: "Delivery",
    deliveryPickup: "Pickup at our shop - FREE",
    deliveryPickupHint: "Collect at Plaza Simanggang during opening hours.",
    deliverySriAman: "Delivery within Sri Aman - RM5",
    deliverySriAmanHint: "Within 5km of the shop.",
    deliverySarawak: "Postage within Sarawak - RM10",
    deliverySarawakHint: "Maximum 3 items per order.",
    deliveryPeninsular: "Postage to Peninsular Malaysia & Sabah - RM15",
    deliveryPeninsularHint: "Maximum 2 items per order.",
    deliveryWhatsapp: "Other areas / arrange in WhatsApp - postage add on",
    deliveryWhatsappHint: "We will confirm the postage cost with you on WhatsApp.",
    // {fee} = the delivery fee
    deliveryFee: "Delivery fee",
    grandTotal: "Total to pay",
    // {max} = the cap, {count} = items in cart
    deliveryItemCap: "This delivery option allows a maximum of {max} items - your cart has {count}. Please remove some items or choose another option.",
    addressLabel: "Delivery address *",
    addressPlaceholder: "House number, street, taman/village, town, postcode",
    errAddress: "Please enter your delivery address.",
    // Short delivery labels for the admin order cards
    deliveryPickupShort: "Pickup at shop",
    deliverySriAmanShort: "Deliver within Sri Aman",
    deliverySarawakShort: "Postage within Sarawak",
    deliveryPeninsularShort: "Postage: Peninsular/Sabah",
    deliveryWhatsappShort: "Postage arranged via WhatsApp",
  },

  // ---- Orders (admin Orders tab) --------------------------------------------------
  orders: {
    // Tab label
    tabTitle: "Orders",
    title: "Orders",
    intro: "Customer orders come in here. Confirm them, then mark completed when picked up.",
    empty: "No orders yet. When a customer checks out on the website, the order appears here.",
    emptyAction: "No orders waiting - all done! 👍",
    orderId: "Order",
    customer: "Customer",
    items: "Items",
    total: "Total",
    status: "Status",
    placedAt: "Placed",
    // Page sections
    needsActionTitle: "Waiting for action",
    finishedTitle: "Finished",
    // Status pills
    statusNew: "New",
    statusConfirmed: "Confirmed",
    statusCompleted: "Completed",
    statusCancelled: "Cancelled",
    // Big actions (one button at a time)
    bigConfirm: "Confirm order",
    bigPickedUp: "Picked up ✓",
    // Small actions
    confirm: "Confirm",
    markCompleted: "Mark completed",
    cancelOrder: "Cancel",
    cancelConfirm: "Cancel this order? The customer will get a WhatsApp message.",
    keepOrder: "Keep order",
    // Deleting finished/cancelled orders (cleans the archive)
    deleteOrder: "Delete",
    // Price verification on order cards
    priceNow: "current",
    priceChangedHint: "The product's price changed after this order was placed - the shop's current price is shown in brackets. The order total uses the price at the time of ordering.",
    deleteConfirm: "Delete this order permanently? The customer's message was already sent.",
    deletedToast: "Order deleted",
    // Details
    viewDetails: "Details",
    closeDetails: "Close",
    paymentMethod: "Payment",
    paymentInStore: "Pay in store",
    paymentViaWhatsapp: "Pay via WhatsApp",
    // Payment guidance chips on the card
    chipSendQr: "Send QR first",
    chipPaidAtStore: "Pay at counter",
    // Sound alert when a new order arrives
    newOrderSound: "New order alert",
    soundHint: "Keep this tab open - a chime plays when a new order arrives.",
    refresh: "Refresh",
    newOrderToast: "🔔 New order received - see the Orders tab",
    // WhatsApp messages to the customer (staff taps send).
    // Built in code with line breaks so they read clearly in the chat.
    sendWhatsApp: "WhatsApp the customer",
    sentHint: "Tap to send the WhatsApp message to the customer",
  },

  // ---- Generic ---------------------------------------------------------------
  common: {
    // Small labels reused in several places
    shopNow: "Shop now",
    from: "From",
  },
};

export default en;
