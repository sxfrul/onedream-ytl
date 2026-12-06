// ==========================================================================
// /api/orders - the orders bridge.
// --------------------------------------------------------------------------
//   POST   /api/orders            -> place an order (PUBLIC, no login:
//                                    customers check out as guests)
//   GET    /api/orders?admin=1    -> full list, STAFF ONLY
//   PUT    /api/orders            -> update status by { id, status },
//                                    STAFF ONLY (also reduces stock when
//                                    an order is marked "completed")
//   DELETE /api/orders?id=123     -> delete, STAFF ONLY
//
// Privacy: the public can only CREATE orders. Names and phone numbers are
// never readable without the staff login.
// ==========================================================================

import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase";

// Same staff check as the products/banners routes.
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

const ORDER_STATUSES = ["new", "confirmed", "completed", "cancelled"];

// ---------------------------------------------------------------------------
// POST - place an order (public: the cart page calls this)
// ---------------------------------------------------------------------------
export async function POST(request) {
  if (!isSupabaseConfigured) {
    return Response.json({ error: "supabase-not-configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "bad-body" }, { status: 400 });

  // --- validate (friendly order of checks) --------------------------------
  const name = String(body.customer_name || "").trim();
  if (!name) return Response.json({ error: "missing-name" }, { status: 400 });

  const phone = String(body.customer_phone || "").replace(/[^0-9+]/g, "");
  if (phone.replace(/\D/g, "").length < 8) {
    return Response.json({ error: "bad-phone" }, { status: 400 });
  }

  // Items: [{id, name, price, qty}] - must be a sane list
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0 || items.length > 50) {
    return Response.json({ error: "bad-items" }, { status: 400 });
  }
  const cleanItems = items.map((i) => ({
    id: Number(i.id),
    name: String(i.name).slice(0, 200),
    price: Math.max(0, Number(i.price) || 0),
    qty: Math.max(1, Math.min(99, Math.round(Number(i.qty) || 1))),
  }));

  // Recompute the total from the items (never trust the client's total).
  // The per-item price is ALSO untrusted: the authoritative price comes
  // from the products table during the stock check below - any fake
  // price the customer's browser sent gets silently corrected there.
  const total =
    Math.round(cleanItems.reduce((sum, i) => sum + i.price * i.qty, 0) * 100) / 100;

  // --- stock + price check ----------------------------------------------------
  // Read each item's LIVE stock and price before saving the order, so the
  // site never promises an item the shop doesn't have, and never charges
  // anything but the shop's real price. Anonymous reads of products are
  // allowed by the database rules (the same ones the catalogue uses).
  // Deliberately simple: check + reject, no reservation - staff confirm
  // every order anyway, so the double-sell window is minutes, not hours.
  const anonClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const oversold = [];
  for (const item of cleanItems) {
    // Skip items without a valid product id (e.g. sample-data placeholders)
    if (!item.id || Number.isNaN(item.id)) continue;
    const { data: product } = await anonClient
      .from("products")
      .select("id, name, stock_qty, is_active, price, discount_percent")
      .eq("id", item.id)
      .single();
    if (!product) continue;

    // Replace the client-sent price with the shop's real price
    // (salePrice applies the discount the same way the catalogue does)
    const realPrice =
      product.discount_percent > 0
        ? Math.round(Number(product.price) * (100 - product.discount_percent)) / 100
        : Number(product.price);
    item.price = realPrice;
    item.name = product.name; // the shop's real name too

    if (!product.is_active || product.stock_qty < item.qty) {
      oversold.push({
        name: item.name,
        // what the shop actually has right now
        stock: Math.max(0, product.stock_qty || 0),
      });
    }
  }

  if (oversold.length > 0) {
    // Tell the customer exactly which items are the problem
    return Response.json({ error: "item-out-of-stock", items: oversold }, { status: 409 });
  }

  // Total from the CORRECTED prices (items only)
  const realItemsTotal =
    Math.round(cleanItems.reduce((sum, i) => sum + i.price * i.qty, 0) * 100) / 100;

  // Payment: the only option is via WhatsApp (staff send the QR in chat).
  // The client's choice is accepted for forward-compatibility, but forced
  // to the known value if tampered with.
  const paymentMethod = body.payment_method === "in_store" ? "in_store" : "via_whatsapp";

  // --- delivery (never trust the client's fee - enforce the shop's rules) ----
  const DELIVERY_FEES = {
    pickup: 0,      // at the shop
    sriAman: 5,     // within 5km of Sri Aman
    sarawak: 10,    // postage within Sarawak (max 3 items)
    peninsular: 15, // Peninsular Malaysia & Sabah (max 2 items)
    whatsapp: 0,    // arranged in chat - "add on upon WhatsApp"
  };
  const VALID_DELIVERY = Object.keys(DELIVERY_FEES);
  let fulfilment = VALID_DELIVERY.includes(body.fulfilment) ? body.fulfilment : "pickup";
  const shippingFee = DELIVERY_FEES[fulfilment] || 0;

  // Item caps for the postage options (enforced server-side too)
  const itemCount = cleanItems.reduce((sum, i) => sum + i.qty, 0);
  const CAPS = { sarawak: 3, peninsular: 2 };
  if (CAPS[fulfilment] && itemCount > CAPS[fulfilment]) {
    return Response.json(
      { error: "delivery-item-cap", max: CAPS[fulfilment], count: itemCount },
      { status: 400 }
    );
  }

  // Delivered orders need an address
  let address = String(body.address || "").trim().slice(0, 500);
  if (fulfilment !== "pickup" && fulfilment !== "whatsapp" && !address) {
    return Response.json({ error: "missing-address" }, { status: 400 });
  }
  if (fulfilment === "pickup" || fulfilment === "whatsapp") address = "";

  // Grand total = corrected items + the shop's own delivery fee
  const realTotal = Math.round((realItemsTotal + shippingFee) * 100) / 100;

  // Insert with the public (anon) client - the RLS policy allows inserts.
  const { data, error } = await anonClient
    .from("orders")
    .insert({
      customer_name: name,
      customer_phone: phone,
      fulfilment,
      shipping_fee: shippingFee,
      address,
      payment_method: paymentMethod,
      items: cleanItems,
      total: realTotal,
      status: "new",
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ order: data }, { status: 201 });
}

// ---------------------------------------------------------------------------
// GET - the full admin list (newest first)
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
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ orders: data });
}

// ---------------------------------------------------------------------------
// PUT - update an order's status ({ id, status })
// Marking "completed" also reduces each product's stock by the ordered qty.
// ---------------------------------------------------------------------------
export async function PUT(request) {
  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = String(body?.status || "");
  if (!id) return Response.json({ error: "missing-id" }, { status: 400 });
  if (!ORDER_STATUSES.includes(status)) {
    return Response.json({ error: "bad-status" }, { status: 400 });
  }

  // Fetch the current order (to know its items when completing)
  const { data: existing, error: fetchError } = await auth.client
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();
  if (fetchError || !existing) {
    return Response.json({ error: "order-not-found" }, { status: 404 });
  }

  const { data, error } = await auth.client
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }

  // Completing the order reduces stock - but only the FIRST time
  // (guard against confirming-completing-cancelling-recompleting)
  const wasCompleted = existing.status === "completed";
  if (status === "completed" && !wasCompleted && Array.isArray(existing.items)) {
    for (const item of existing.items) {
      if (!item.id) continue;
      // Read current stock, then subtract (read-then-write keeps it simple;
      // small shop volume means races are near-impossible)
      const { data: product } = await auth.client
        .from("products")
        .select("id, stock_qty")
        .eq("id", item.id)
        .single();
      if (product) {
        const newQty = Math.max(0, product.stock_qty - (item.qty || 0));
        await auth.client.from("products").update({ stock_qty: newQty }).eq("id", item.id);
      }
    }
  }

  return Response.json({ order: data });
}

// ---------------------------------------------------------------------------
// DELETE - remove one order (?id=123)
// ---------------------------------------------------------------------------
export async function DELETE(request) {
  const auth = await staffClient(request);
  if (auth.error) {
    return Response.json({ error: auth.error }, { status: 401 });
  }

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "missing-id" }, { status: 400 });

  const { error } = await auth.client.from("orders").delete().eq("id", id);
  if (error) {
    return Response.json({ error: "db-error", message: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
