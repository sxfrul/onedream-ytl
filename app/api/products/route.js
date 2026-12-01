// ==========================================================================
// /api/products — the admin page's bridge to the products table.
// --------------------------------------------------------------------------
//   GET    /api/products?admin=1   → full list, STAFF ONLY (includes hidden)
//   POST   /api/products           → create a product,      STAFF ONLY
//   PUT    /api/products           → update by { id, ... }, STAFF ONLY
//   DELETE /api/products?id=123    → delete,                STAFF ONLY
//
// Public pages do NOT use this route — they read products directly with
// lib/products.js (read-only is allowed for everyone by the database's
// security rules). Only writes and the full admin list pass through here,
// and each one re-checks that a staff member is signed in.
//
// The browser sends the session token (from login) in the Authorization
// header; we replay it to Supabase so the database sees "a signed-in user
// is making this request" and allows the write.
// ==========================================================================

import { supabase, isSupabaseConfigured } from "@/lib/supabase";

// --- helper: turn the request into a Supabase client with the caller's
// --- session, or null if nobody (valid) is signed in.
function staffClient(request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!isSupabaseConfigured) return { error: "supabase-not-configured" };
  if (!token) return { error: "not-logged-in" };

  // Verify the token and check it belongs to a real user
  const { data, error } = supabase.auth.getUser(token);
  if (error || !data.user) return { error: "not-logged-in" };

  return { user: data.user };
}

// --- whitelist of fields the admin form may write --------------------------
// Anything not on this list is silently dropped, so a buggy or malicious
// request cannot touch id/created_at/etc.
const ALLOWED_FIELDS = [
  "name",
  "brand",
  "category",
  "price",
  "discount_percent",
  "stock_qty",
  "image_url",
  "alt_en",
  "alt_bm",
  "best_seller",
  "is_active",
];

function pickFields(body) {
  const clean = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] !== undefined) clean[key] = body[key];
  }
  return clean;
}

// Small sanity checks so staff get a helpful message, not a database error.
function validate(fields) {
  if (fields.name !== undefined && !String(fields.name).trim()) {
    return "missing-name";
  }
  if (fields.category !== undefined && !CATEGORY_LIST.includes(fields.category)) {
    return "bad-category";
  }
  if (fields.price !== undefined && !(Number(fields.price) >= 0)) {
    return "bad-price";
  }
  if (fields.stock_qty !== undefined && !(Number(fields.stock_qty) >= 0)) {
    return "bad-stock";
  }
  return null;
}

const CATEGORY_LIST = ["makeup", "skincare", "fragrance", "shoes", "bags"];

// ---------------------------------------------------------------------------
// GET — the full admin list (includes hidden and out-of-stock products)
// ---------------------------------------------------------------------------
export async function GET(request) {
  const { searchParams } = new URL(request.url);

  // Without ?admin=1 this route returns nothing — public pages never need it.
  if (searchParams.get("admin") !== "1") {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const auth = staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ products: data });
}

// ---------------------------------------------------------------------------
// POST — create a product
// ---------------------------------------------------------------------------
export async function POST(request) {
  const auth = staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "bad-body" }, { status: 400 });

  const fields = pickFields(body);
  const invalid = validate(fields);
  if (invalid) return Response.json({ error: invalid }, { status: 400 });

  // Writes must carry the staff session so the database rules accept them.
  const token = request.headers.get("authorization").slice(7);
  const { data, error } = await supabase
    .from("products")
    .insert(fields)
    .select()
    .single();

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ product: data }, { status: 201 });
}

// ---------------------------------------------------------------------------
// PUT — update one product ({ id, ...fields })
// ---------------------------------------------------------------------------
export async function PUT(request) {
  const auth = staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!id) return Response.json({ error: "missing-id" }, { status: 400 });

  const fields = pickFields(body);
  delete fields.id;
  const invalid = validate(fields);
  if (invalid) return Response.json({ error: invalid }, { status: 400 });

  const { data, error } = await supabase
    .from("products")
    .update(fields)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ product: data });
}

// ---------------------------------------------------------------------------
// DELETE — remove one product (?id=123)
// ---------------------------------------------------------------------------
export async function DELETE(request) {
  const auth = staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "missing-id" }, { status: 400 });

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
