// ==========================================================================
// Product helpers - one place for every read/write of shop products.
// --------------------------------------------------------------------------
// Every page and the admin tool use these functions, so the rules
// ("only active products appear", "what counts as a best seller",
// "how discounts are computed") are written ONCE.
//
// FALLBACK MODE: if Supabase is not configured (or unreachable), these
// functions return the sample products from data/featuredProducts.js so
// the website still looks complete - e.g. on a teammate's laptop before
// they set up .env.local.
// ==========================================================================

import { createClient } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { featuredProducts as sampleProducts } from "@/data/featuredProducts";

// The categories the shop uses (matches data/categories.js ids).
export const CATEGORY_IDS = ["makeup", "skincare", "fragrance", "shoes", "bags"];

// ---------------------------------------------------------------------------
// price math (kept here so admin + catalogue always agree)
// ---------------------------------------------------------------------------

// What the customer pays after the discount: RM39.90 with 20% off → RM31.92
// discount_percent supports decimals (0.25 = RM4.00 → RM3.99).
export function salePrice(price, discountPercent) {
  const off = Number(discountPercent) || 0;
  if (off <= 0) return Number(price);
  return Math.round(Number(price) * (100 - off)) / 100;
}

// The reverse: what percent gives this sale price? Used by the admin form
// so staff can type the price they want (RM3.99) instead of a percentage.
// Returns 0 when there's no meaningful discount, and never exceeds 100.
export function percentForSalePrice(price, sale) {
  const base = Number(price);
  const target = Number(sale);
  if (!base || !target || Number.isNaN(base) || Number.isNaN(target)) return 0;
  if (target >= base) return 0; // no discount (or a markup - not allowed)
  const percent = ((base - target) / base) * 100;
  return Math.min(100, Math.round(percent * 100) / 100); // 2 decimals
}

// ---------------------------------------------------------------------------
// reads (public pages)
// ---------------------------------------------------------------------------

/**
 * All products in one category, as shoppers should see them:
 * active only, in-stock products first, then newest.
 * Returns { products, isFallback }.
 */
export async function getProductsByCategory(category) {
  if (!isSupabaseConfigured) {
    return {
      products: sampleProducts
        .map((p) => toPublicShape(p))
        .filter((p) => p.category === category),
      isFallback: true,
    };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("category", category)
    .eq("is_active", true)
    .order("stock_qty", { ascending: false }) // in-stock items first
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[beauteeq] getProductsByCategory failed:", error.message);
    return { products: [], isFallback: false };
  }
  return { products: data, isFallback: false };
}

/**
 * Best sellers for the landing page (active + best_seller + in stock).
 * Returns { products, isFallback }.
 */
export async function getBestSellers(limit = 8) {
  if (!isSupabaseConfigured) {
    return { products: sampleProducts.map((p) => toPublicShape(p)), isFallback: true };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .eq("best_seller", true)
    .gt("stock_qty", 0)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[beauteeq] getBestSellers failed:", error.message);
    return { products: sampleProducts.map((p) => toPublicShape(p)), isFallback: true };
  }
  return { products: data, isFallback: false };
}

/**
 * Search active products by name or brand (case-insensitive).
 * Used by the /search page. Returns { products, isFallback }.
 */
export async function searchProducts(query) {
  const needle = String(query || "").trim();
  if (!needle) return { products: [], isFallback: false };

  // Fallback mode (database not configured): filter the sample data -
  // the same simple approach the admin product list uses.
  if (!isSupabaseConfigured) {
    const lower = needle.toLowerCase();
    const matches = sampleProducts
      .map((p) => toPublicShape(p))
      .filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          (p.brand || "").toLowerCase().includes(lower)
      );
    return { products: matches, isFallback: true };
  }

  // Postgres pattern characters must be escaped so typing "%" or "_"
  // in the search box doesn't act as a wildcard.
  const escaped = needle.replace(/[%_\\]/g, (ch) => "\\" + ch);

  // ilike = case-insensitive "contains". Matches name OR brand.
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .or(`name.ilike.%${escaped}%,brand.ilike.%${escaped}%`)
    // in-stock first, then newest - same ordering as the catalogue pages
    .order("stock_qty", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(40);

  if (error) {
    console.error("[beauteeq] searchProducts failed:", error.message);
    return { products: [], isFallback: false };
  }
  return { products: data, isFallback: false };
}

/**
 * One product by id (the catalogue's "click to enlarge" view).
 */
export async function getProductById(id) {
  if (!isSupabaseConfigured) {
    const sample = sampleProducts.find((p) => p.id === id);
    return sample ? { product: toPublicShape(sample), isFallback: true } : { product: null, isFallback: true };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error) {
    console.error("[beauteeq] getProductById failed:", error.message);
    return { product: null, isFallback: false };
  }
  return { product: data, isFallback: false };
}

// ---------------------------------------------------------------------------
// writes (admin only - the API routes check the staff login first)
// ---------------------------------------------------------------------------

/** Fetch every product, including hidden/out-of-stock, for the admin list. */
export async function getAllProductsForAdmin() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

/** Create a product. `fields` is the shape of the admin form. */
export async function createProduct(fields) {
  const { data, error } = await supabase.from("products").insert(fields).select().single();
  if (error) throw new Error(error.message);
  return data;
}

/** Update one product by id. */
export async function updateProduct(id, fields) {
  const { data, error } = await supabase
    .from("products")
    .update(fields)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Delete one product by id (the admin asks "are you sure?" first). */
export async function deleteProduct(id) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// photo uploads (admin)
// ---------------------------------------------------------------------------

/**
 * Build a one-off Supabase client that carries the STAFF session (the
 * token the admin page keeps in localStorage). Storage uploads need it:
 * the "Staff can upload photos" policy only lets signed-in staff write,
 * and the plain shared client runs as an anonymous visitor.
 */
function staffStorageClient() {
  // Reads only run in the browser (admin page context) - localStorage
  // doesn't exist on the server.
  let token = null;
  try {
    token = window.localStorage.getItem("beauteeq-admin-token");
  } catch {
    // localStorage unavailable - fall through to anonymous (will fail
    // with a clear permission error)
  }
  if (!token) {
    throw new Error("not-logged-in");
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );
}

/**
 * Upload a photo for a product and return its public URL.
 * The file is stored in the "product-images" bucket created by schema.sql.
 */
export async function uploadProductImage(file) {
  // Build a filename that can't collide: timestamp + cleaned filename
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
  const path = `${Date.now()}-${safeName}`;

  const client = staffStorageClient();
  const { error } = await client.storage
    .from("product-images")
    .upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw new Error(error.message);

  const { data } = client.storage.from("product-images").getPublicUrl(path);
  return data.publicUrl;
}

// ---------------------------------------------------------------------------
// banners (hero carousel) - read helper + upload, used by the landing page
// and the admin Banners tab
// ---------------------------------------------------------------------------

/**
 * Active hero banners for the landing page, in staff's chosen order.
 * Returns [] when the table is empty or unreachable - the caller falls
 * back to the static slides in data/heroSlides.js.
 */
export async function getActiveBanners() {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    // Most likely cause: banners-table.sql hasn't been run yet. Quietly
    // fall back to the static slides - the site never looks broken.
    console.error("[beauteeq] getActiveBanners failed:", error.message);
    return [];
  }
  return data || [];
}

/**
 * Upload a banner photo (widescreen hero image) → public URL.
 * Same staff-token pattern as uploadProductImage, different bucket.
 */
export async function uploadBannerImage(file) {
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
  const path = `${Date.now()}-${safeName}`;

  const client = staffStorageClient();
  const { error } = await client.storage
    .from("banner-images")
    .upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw new Error(error.message);

  const { data } = client.storage.from("banner-images").getPublicUrl(path);
  return data.publicUrl;
}

// ---------------------------------------------------------------------------
// promotions (homepage "This week's promotions") - read helper + upload
// ---------------------------------------------------------------------------

/**
 * Active promotions for the homepage, in staff's chosen order.
 * Returns [] when the table is empty or unreachable - the Promotions
 * section then falls back to the static data, so the homepage never
 * looks broken.
 */
export async function getActivePromotions() {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    // Most likely: promotions-table.sql hasn't been run yet. Quietly
    // fall back to the static content.
    console.error("[beauteeq] getActivePromotions failed:", error.message);
    return [];
  }
  return data || [];
}

/**
 * Upload a promotion photo -> public URL (staff-token pattern, own bucket).
 */
export async function uploadPromotionImage(file) {
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
  const path = `${Date.now()}-${safeName}`;

  const client = staffStorageClient();
  const { error } = await client.storage
    .from("promotion-images")
    .upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw new Error(error.message);

  const { data } = client.storage.from("promotion-images").getPublicUrl(path);
  return data.publicUrl;
}

// ---------------------------------------------------------------------------
// promotion FLYER (homepage promotions section) - a PDF staff upload
// ---------------------------------------------------------------------------
// Storage-only, no database table: each upload lives in its own folder
//   promotion-images/flyers/<timestamp>/flyer.pdf
//   promotion-images/flyers/<timestamp>/page-01.jpg, page-02.jpg, ...
// The page images are rendered from the PDF in the admin's browser, so
// customers just see light JPEGs (phones can't show PDFs inline reliably).
// The newest folder is the live flyer; older ones are deleted on upload.

const FLYER_BUCKET = "promotion-images";
const FLYER_ROOT = "flyers";

/**
 * The current flyer, or null when none is uploaded.
 * -> { folder, uploadedAt: Date, pdfUrl, pages: [url, ...] }
 */
export async function getCurrentFlyer() {
  if (!isSupabaseConfigured) return null;
  const storage = supabase.storage.from(FLYER_BUCKET);

  const { data: folders, error } = await storage.list(FLYER_ROOT, {
    limit: 100,
    sortBy: { column: "name", order: "desc" },
  });
  if (error) {
    console.error("[beauteeq] getCurrentFlyer failed:", error.message);
    return null;
  }
  // Folders come back with id === null; names are upload timestamps.
  const latest = (folders || []).filter((f) => f.id === null && /^\d+$/.test(f.name)).sort((a, b) => b.name.localeCompare(a.name))[0];
  if (!latest) return null;

  const folder = `${FLYER_ROOT}/${latest.name}`;
  const { data: files } = await storage.list(folder, { limit: 100, sortBy: { column: "name", order: "asc" } });
  const url = (name) => storage.getPublicUrl(`${folder}/${name}`).data.publicUrl;
  const pages = (files || []).filter((f) => /^page-\d+\.jpg$/.test(f.name)).map((f) => url(f.name));
  if (pages.length === 0) return null; // half-finished upload

  const pdf = (files || []).find((f) => f.name === "flyer.pdf");
  return {
    folder,
    uploadedAt: new Date(Number(latest.name)),
    pdfUrl: pdf ? url("flyer.pdf") : null,
    pages,
  };
}

/**
 * Upload a new flyer (staff only): the original PDF + one JPEG per page.
 * `onProgress(done, total)` reports each finished file. When everything is
 * up, older flyers are removed so only the new one stays live.
 */
export async function uploadFlyer(pdfFile, pageBlobs, onProgress) {
  const client = staffStorageClient();
  const storage = client.storage.from(FLYER_BUCKET);
  const folder = `${FLYER_ROOT}/${Date.now()}`;
  const total = pageBlobs.length + 1;
  let done = 0;

  const put = async (name, body, contentType) => {
    const { error } = await storage.upload(`${folder}/${name}`, body, { contentType, cacheControl: "3600", upsert: false });
    if (error) throw new Error(error.message);
    onProgress?.(++done, total);
  };

  // Pages first, PDF last: the homepage ignores a folder without pages.
  for (let i = 0; i < pageBlobs.length; i++) {
    await put(`page-${String(i + 1).padStart(2, "0")}.jpg`, pageBlobs[i], "image/jpeg");
  }
  await put("flyer.pdf", pdfFile, "application/pdf");

  // Only the new flyer should remain.
  await deleteFlyers(client, (name) => `${FLYER_ROOT}/${name}` !== folder);
  return folder;
}

/** Remove the current flyer (staff only) - the promotions section hides. */
export async function removeFlyer() {
  await deleteFlyers(staffStorageClient(), () => true);
}

async function deleteFlyers(client, shouldDelete) {
  const storage = client.storage.from(FLYER_BUCKET);
  const { data: folders } = await storage.list(FLYER_ROOT, { limit: 100 });
  for (const f of folders || []) {
    if (f.id !== null || !shouldDelete(f.name)) continue;
    const { data: files } = await storage.list(`${FLYER_ROOT}/${f.name}`, { limit: 100 });
    const paths = (files || []).map((x) => `${FLYER_ROOT}/${f.name}/${x.name}`);
    if (paths.length) {
      const { error } = await storage.remove(paths);
      if (error) throw new Error(error.message);
    }
  }
}

// ---------------------------------------------------------------------------
// internal
// ---------------------------------------------------------------------------

// The sample data (featuredProducts.js) uses a slightly older shape with
// oldPrice; map it onto the database shape so both look identical to pages.
function toPublicShape(sample) {
  return {
    id: sample.id,
    name: sample.name,
    brand: sample.brand,
    category: sample.category || "makeup",
    price: sample.price,
    discount_percent: sample.oldPrice
      ? Math.round((1 - sample.price / sample.oldPrice) * 100)
      : 0,
    stock_qty: 10, // sample data pretends everything is in stock
    image_url: sample.image,
    alt_en: sample.alt?.en || sample.name,
    alt_bm: sample.alt?.bm || sample.name,
    best_seller: sample.bestSeller || false,
    is_active: true,
  };
}
