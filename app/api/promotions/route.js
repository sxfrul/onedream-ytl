// ==========================================================================
// /api/promotions - the admin page's bridge to the promotions table.
// --------------------------------------------------------------------------
//   GET    /api/promotions?admin=1  -> full list, STAFF ONLY
//   POST   /api/promotions          -> create,   STAFF ONLY
//   PUT    /api/promotions          -> update { id, ... }, STAFF ONLY
//   DELETE /api/promotions?id=123   -> delete,  STAFF ONLY
//
// The homepage reads active promotions directly with lib/products.js
// (public read); only staff changes pass through here - the same
// security pattern as /api/products and /api/banners.
// ==========================================================================

import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase";

async function staffClient(request) {
  if (!isSupabaseConfigured) return { error: "supabase-not-configured" };

  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return { error: "not-logged-in" };

  const { data, error } = await createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ).auth.getUser(token);
  if (error || !data?.user) return { error: "not-logged-in" };

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );
  return { client };
}

const ALLOWED_FIELDS = [
  "title_en",
  "title_bm",
  "text_en",
  "text_bm",
  "image_url",
  "badge",
  "ends_at",
  "sort_order",
  "is_active",
];

const BADGES = ["bundle", "discount", "new", "freeshipping"];

function pickFields(body) {
  const clean = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] !== undefined) clean[key] = body[key];
  }
  return clean;
}

// ---------------------------------------------------------------------------
// GET - full admin list
// ---------------------------------------------------------------------------
export async function GET(request) {
  if (new URL(request.url).searchParams.get("admin") !== "1") {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const { data, error } = await auth.client
    .from("promotions")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ promotions: data });
}

// ---------------------------------------------------------------------------
// POST - create a promotion
// ---------------------------------------------------------------------------
export async function POST(request) {
  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "bad-body" }, { status: 400 });

  const fields = pickFields(body);
  if (!String(fields.title_en || "").trim()) {
    return Response.json({ error: "missing-title" }, { status: 400 });
  }
  if (!String(fields.image_url || "").trim()) {
    return Response.json({ error: "missing-image" }, { status: 400 });
  }
  if (fields.badge && !BADGES.includes(fields.badge)) {
    fields.badge = "discount"; // unknown badge -> sensible default
  }

  const { data, error } = await auth.client
    .from("promotions")
    .insert(fields)
    .select()
    .single();

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ promotion: data }, { status: 201 });
}

// ---------------------------------------------------------------------------
// PUT - update one promotion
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

  const { data, error } = await auth.client
    .from("promotions")
    .update(fields)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ promotion: data });
}

// ---------------------------------------------------------------------------
// DELETE - remove one promotion
// ---------------------------------------------------------------------------
export async function DELETE(request) {
  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "missing-id" }, { status: 400 });

  const { error } = await auth.client.from("promotions").delete().eq("id", id);
  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
