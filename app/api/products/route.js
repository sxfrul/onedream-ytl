// ==========================================================================
// /api/products - the admin page's bridge to the products table.
// --------------------------------------------------------------------------
//   GET    /api/products?admin=1   → full list, STAFF ONLY (includes hidden)
//   POST   /api/products           → create a product,      STAFF ONLY
//   PUT    /api/products           → update by { id, ... }, STAFF ONLY
//   DELETE /api/products?id=123    → delete,                STAFF ONLY
//
// Public pages do NOT use this route - they read products directly with
// lib/products.js (read-only is allowed for everyone by the database's
// security rules). Only writes and the full admin list pass through here,
// and each one re-checks that a staff member is signed in.
//
// HOW THE STAFF CHECK WORKS: the browser sends the session token (from
// login) in the "Authorization: Bearer ..." header. We verify it with
// Supabase, then create a one-off client that carries the staff session -
// so the database's "authenticated" rules accept the write.
// ==========================================================================

import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase";

// --- helper: verify the caller's token and build a Supabase client that
// --- acts as that staff member. Returns { client } or { error }.
async function staffClient(request) {
  if (!isSupabaseConfigured) return { error: "supabase-not-configured" };

  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return { error: "not-logged-in" };

  // Verify the token actually belongs to a real, signed-in user.
  const { data, error } = await createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ).auth.getUser(token);
  if (error || !data?.user) return { error: "not-logged-in" };

  // A fresh client with global Authorization headers: every query it runs
  // is treated as this staff member by the database rules.
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );
  return { client };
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
  "description_en",
  "description_bm",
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
// GET - the full admin list (includes hidden and out-of-stock products)
// ---------------------------------------------------------------------------
export async function GET(request) {
  const { searchParams } = new URL(request.url);

  // Without ?admin=1 this route returns nothing - public pages never need it.
  if (searchParams.get("admin") !== "1") {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const { data, error } = await auth.client
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ products: data });
}

// ---------------------------------------------------------------------------
// POST - create a product
// ---------------------------------------------------------------------------
export async function POST(request) {
  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "bad-body" }, { status: 400 });

  const fields = pickFields(body);
  const invalid = validate(fields);
  if (invalid) return Response.json({ error: invalid }, { status: 400 });

  // auth.client carries the staff session, so the database rules accept it.
  const { data, error } = await auth.client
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
// PUT - update one product ({ id, ...fields })
// ---------------------------------------------------------------------------
export async function PUT(request) {
  const auth = await staffClient(request);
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

  const { data, error } = await auth.client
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
// DELETE - remove one product (?id=123)
// ---------------------------------------------------------------------------
export async function DELETE(request) {
  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "missing-id" }, { status: 400 });

  const { error } = await auth.client.from("products").delete().eq("id", id);
  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
