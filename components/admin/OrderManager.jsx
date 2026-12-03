"use client";

// ==========================================================================
// OrderManager - the "Orders" tab of the admin page.
// --------------------------------------------------------------------------
// Staff see every order, newest first, with status pills:
//   New -> Confirm -> Completed   (or Cancel)
// Every status change also opens a pre-filled WhatsApp message to the
// CUSTOMER's phone (staff just taps send) - that's the notification.
//
// The parent (admin page) passes `token` for authenticated API calls.
// ==========================================================================

import { useCallback, useEffect, useState } from "react";
import { useLanguage, format } from "@/lib/i18n";

// Turn a local phone (012-3456789) into the wa.me format (60123456789)
function customerWaLink(phone, message) {
  let p = String(phone || "").replace(/[^0-9]/g, "");
  // Malaysian numbers: leading 0 becomes country code 60
  if (p.startsWith("0")) p = "6" + p;
  return `https://wa.me/${p}?text=${encodeURIComponent(message)}`;
}

// Status pill labels + colors
const STATUS_CLASSES = {
  new: "pill--low",      // amber
  confirmed: "pill--ok", // green
  completed: "pill--hidden", // neutral
  cancelled: "pill--out", // red
};

export default function OrderManager({ token }) {
  const { t } = useLanguage();

  const [orders, setOrders] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  // The order whose details panel is open (null = closed)
  const [openOrder, setOpenOrder] = useState(null);
  // The order being cancelled (null = dialog closed)
  const [cancelling, setCancelling] = useState(null);

  function authHeaders() {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // --- load the list ----------------------------------------------------------
  const loadOrders = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await fetch("/api/orders?admin=1", { headers: authHeaders() });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setOrders(data.orders);
    } catch {
      setLoadError(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (token) loadOrders();
  }, [token, loadOrders]);

  // --- status change ------------------------------------------------------------
  async function setStatus(order, status) {
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ id: order.id, status }),
      });
      if (res.ok) await loadOrders();
    } finally {
      setBusy(false);
    }
  }

  // The WhatsApp message for a status (pre-filled; staff taps send)
  function waMessageFor(order, status) {
    if (status === "confirmed") {
      return format(t.orders.waConfirmed, {
        name: order.customer_name,
        id: order.id,
        total: Number(order.total).toFixed(2),
      });
    }
    if (status === "completed") {
      return format(t.orders.waCompleted, { name: order.customer_name, id: order.id });
    }
    if (status === "cancelled") {
      return format(t.orders.waCancelled, { name: order.customer_name, id: order.id });
    }
    return "";
  }

  // Status change + open WhatsApp to the customer in one action
  async function setStatusAndNotify(order, status) {
    await setStatus(order, status);
    // Show the WhatsApp link panel for this order
    setOpenOrder(order.id);
  }

  function statusLabel(status) {
    return {
      new: t.orders.statusNew,
      confirmed: t.orders.statusConfirmed,
      completed: t.orders.statusCompleted,
      cancelled: t.orders.statusCancelled,
    }[status] || status;
  }

  // "Placed 2 Dec, 3:15 PM"
  function placedAt(order) {
    const d = new Date(order.created_at);
    return d.toLocaleString();
  }

  return (
    <div>
      <div className="admin-bar">
        <div>
          <h1 className="admin-bar__title">{t.orders.title}</h1>
          <p className="admin-form__hint">{t.orders.intro}</p>
        </div>
      </div>

      {loadError && <p className="admin-empty">{t.admin.loadError}</p>}

      {!loadError && orders.length === 0 && (
        <p className="admin-empty">{t.orders.empty}</p>
      )}

      {orders.length > 0 && (
        <div className="order-list">
          {orders.map((order) => (
            <div key={order.id} className={`order-card order-card--${order.status}`}>
              {/* header row: id, status, time */}
              <div className="order-card__head">
                <span className="order-card__id">
                  {t.orders.orderId} #{order.id}
                </span>
                <span className={`pill ${STATUS_CLASSES[order.status] || ""}`}>
                  {statusLabel(order.status)}
                </span>
                <span className="order-card__time">{placedAt(order)}</span>
              </div>

              {/* summary row: customer + total */}
              <div className="order-card__summary">
                <div>
                  <strong>{order.customer_name}</strong>
                  <span className="order-card__phone">{order.customer_phone}</span>
                </div>
                <span className="order-card__total">
                  {t.featured.currencySymbol}
                  {Number(order.total).toFixed(2)}
                </span>
              </div>

              {/* items preview (always visible - it's the whole point) */}
              <ul className="order-card__items">
                {(order.items || []).map((item, i) => (
                  <li key={i}>
                    {item.qty} × {item.name}
                    <span className="order-card__item-price">
                      {t.featured.currencySymbol}
                      {(item.price * item.qty).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* actions - which ones depend on the current status */}
              <div className="order-card__actions">
                {order.status === "new" && (
                  <>
                    <button
                      className="btn btn--primary btn--small"
                      type="button"
                      disabled={busy}
                      onClick={() => setStatusAndNotify(order, "confirmed")}
                    >
                      {t.orders.confirm}
                    </button>
                    <button
                      className="btn btn--danger btn--small"
                      type="button"
                      disabled={busy}
                      onClick={() => setCancelling(order)}
                    >
                      {t.orders.cancelOrder}
                    </button>
                  </>
                )}
                {order.status === "confirmed" && (
                  <>
                    <button
                      className="btn btn--primary btn--small"
                      type="button"
                      disabled={busy}
                      onClick={() => setStatusAndNotify(order, "completed")}
                    >
                      {t.orders.markCompleted}
                    </button>
                    <button
                      className="btn btn--danger btn--small"
                      type="button"
                      disabled={busy}
                      onClick={() => setCancelling(order)}
                    >
                      {t.orders.cancelOrder}
                    </button>
                  </>
                )}
                {(order.status === "completed" || order.status === "cancelled") && (
                  <a
                    className="btn btn--outline btn--small"
                    href={customerWaLink(order.customer_phone, waMessageFor(order, order.status))}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.orders.sendWhatsApp}
                  </a>
                )}
              </div>

              {/* after a status change: the WhatsApp link for the customer */}
              {openOrder === order.id && order.status !== "new" && (
                <div className="order-card__notify">
                  <a
                    className="btn btn--whatsapp btn--small"
                    href={customerWaLink(order.customer_phone, waMessageFor(order, order.status))}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.orders.sendWhatsApp}
                  </a>
                  <button
                    className="btn btn--outline btn--small"
                    type="button"
                    onClick={() => setOpenOrder(null)}
                  >
                    {t.orders.closeDetails}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* cancel confirmation */}
      {cancelling && (
        <div className="admin-confirm" role="alertdialog" aria-modal="true">
          <div className="admin-confirm__card">
            <p>{t.orders.cancelConfirm}</p>
            <div className="admin-confirm__buttons">
              <button
                className="btn btn--outline"
                type="button"
                onClick={() => setCancelling(null)}
              >
                {t.orders.keepOrder}
              </button>
              <button
                className="btn btn--danger"
                type="button"
                onClick={async () => {
                  const order = cancelling;
                  setCancelling(null);
                  await setStatusAndNotify(order, "cancelled");
                }}
              >
                {t.orders.cancelOrder}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
