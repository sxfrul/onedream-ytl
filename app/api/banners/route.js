// ==========================================================================
// /api/banners — the admin page's bridge to the banners table.
// --------------------------------------------------------------------------
//   GET    /api/banners?admin=1   → full list, STAFF ONLY
//   POST   /api/banners           → create a banner,    STAFF ONLY
//   PUT    /api/banners           → update by { id, … }, STAFF ONLY
//   DELETE /api/banners?id=123    → delete,             STAFF ONLY
//
// The landing page does NOT use this route — it reads active banners
// directly with lib/products.js (public read). Only staff changes and the
// full admin list pass through here, each re-checking the staff session —
// the exact same security pattern as /api/products.
// ==========================================================================

import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase";

// Same helper as the products route: verify the caller's token, then build
// a client that acts as that staff member.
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

// Fields the banner form may write (whitelist — everything else is dropped).
const ALLOWED_FIELDS = ["image_url", "link_url", "alt_en", "alt_bm", "sort_order", "is_active"];

function pickFields(body) {
  const clean = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] !== undefined) clean[key] = body[key];
  }
  return clean;
}

// ---------------------------------------------------------------------------
// GET — the full admin list (includes hidden banners)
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
    .from("banners")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ banners: data });
}

// ---------------------------------------------------------------------------
// POST — create a banner
// ---------------------------------------------------------------------------
export async function POST(request) {
  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "bad-body" }, { status: 400 });

  const fields = pickFields(body);
  if (!fields.image_url) return Response.json({ error: "missing-image" }, { status: 400 });
  if (!fields.link_url) fields.link_url = "/";

  const { data, error } = await auth.client
    .from("banners")
    .insert(fields)
    .select()
    .single();

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ banner: data }, { status: 201 });
}

// ---------------------------------------------------------------------------
// PUT — update one banner ({ id, ...fields })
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
    .from("banners")
    .update(fields)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ banner: data });
}

// ---------------------------------------------------------------------------
// DELETE — remove one banner (?id=123)
// ---------------------------------------------------------------------------
export async function DELETE(request) {
  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "missing-id" }, { status: 400 });

  const { error } = await auth.client.from("banners").delete().eq("id", id);
  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
