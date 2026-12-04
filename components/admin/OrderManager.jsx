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

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage, format } from "@/lib/i18n";
import {
  customerConfirmMessage,
  customerCompletedMessage,
  customerCancelledMessage,
} from "@/lib/orderMessages";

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

import TableSkeleton from "@/components/admin/TableSkeleton";

export default function OrderManager({ token }) {
  const { t } = useLanguage();

  const [orders, setOrders] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true); // true until the first load finishes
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
    setLoading(true);
    try {
      const res = await fetch("/api/orders?admin=1", { headers: authHeaders() });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setOrders(data.orders);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (token) loadOrders();
  }, [token, loadOrders]);

  // --- new-order chime ---------------------------------------------------------
  // The tab checks for new orders every 20 seconds while staff are on the
  // Orders tab. When an order with status "new" appears that wasn't there
  // before, a chime plays. (Real-time push would need a paid service;
  // simple polling fits a small shop perfectly.)
  const knownNewOrderIds = useRef(new Set());

  // Remember the "new" orders from the FIRST load so the chime doesn't
  // fire for orders that already existed when the tab was opened.
  useEffect(() => {
    if (orders.length > 0 && knownNewOrderIds.current.size === 0 && !firstLoadDone.current) {
      orders.forEach((o) => {
        if (o.status === "new") knownNewOrderIds.current.add(o.id);
      });
      firstLoadDone.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  const firstLoadDone = useRef(false);

  useEffect(() => {
    if (!token) return;

    const checkForNewOrders = async () => {
      try {
        const res = await fetch("/api/orders?admin=1", { headers: authHeaders() });
        if (!res.ok) return;
        const data = await res.json();

        // Find "new" orders we haven't seen before
        const freshNew = data.orders.filter(
          (o) => o.status === "new" && !knownNewOrderIds.current.has(o.id)
        );

        if (firstLoadDone.current && freshNew.length > 0) {
          // A genuinely new order arrived - chime + refresh the list!
          freshNew.forEach((o) => knownNewOrderIds.current.add(o.id));
          playChime();
          setOrders(data.orders);
        } else {
          // No new ones - still update statuses quietly
          setOrders(data.orders);
        }
      } catch {
        // network hiccup - just try again next interval
      }
    };

    const timer = setInterval(checkForNewOrders, 20000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Play a two-tone "ding-dong" chime with the Web Audio API (no sound
  // file needed). Browsers require a user interaction (the staff login
  // click) before audio can play - which staff always did to get here.
  function playChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const note = (freq, start, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };
      note(880, 0, 0.25); // ding
      note(1174, 0.18, 0.35); // dong (D6 - a pleasant doorbell pair)
    } catch {
      // audio blocked - the visual list still updates
    }
  }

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

  // The WhatsApp message for a status (pre-filled; staff taps send).
  // Built by lib/orderMessages.js with clear line-by-line formatting.
  function waMessageFor(order, status) {
    if (status === "confirmed") return customerConfirmMessage(order, t);
    if (status === "completed") return customerCompletedMessage(order);
    if (status === "cancelled") return customerCancelledMessage(order);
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
          <p className="admin-form__hint">🔔 {t.orders.soundHint}</p>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : loadError && <p className="admin-empty">{t.admin.loadError}</p>}

      {/* ---- split orders into "needs action" vs "finished" ---- */}
      {!loading && (() => {
        // Action needed: new + confirmed. Finished: completed + cancelled.
        // Newest first within each group.
        const needsAction = orders.filter(
          (o) => o.status === "new" || o.status === "confirmed"
        );
        const finished = orders.filter(
          (o) => o.status === "completed" || o.status === "cancelled"
        );

        return (
          <>
            {/* ============ NEEDS ACTION ============ */}
            {needsAction.length > 0 && (
              <div className="order-section">
                <h2 className="order-section__title">
                  ⏳ {t.orders.needsActionTitle}
                  <span className="order-section__count">{needsAction.length}</span>
                </h2>
                <div className="order-list">
                  {needsAction.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      busy={busy}
                      t={t}
                      isActionCard
                      onBigAction={() =>
                        setStatusAndNotify(order, order.status === "new" ? "confirmed" : "completed")
                      }
                      onCancel={() => setCancelling(order)}
                      openOrder={openOrder}
                      setOpenOrder={setOpenOrder}
                      waMessageFor={waMessageFor}
                      customerWaLink={customerWaLink}
                      statusLabel={statusLabel}
                      placedAt={placedAt}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Nothing waiting? A calm "all done" note */}
            {!loadError && needsAction.length === 0 && finished.length > 0 && (
              <p className="admin-empty">✅ {t.orders.emptyAction}</p>
            )}
            {!loadError && orders.length === 0 && (
              <p className="admin-empty">{t.orders.empty}</p>
            )}

            {/* ============ FINISHED ============ */}
            {finished.length > 0 && (
              <details className="order-finished">
                <summary className="order-section__title order-section__title--done">
                  📦 {t.orders.finishedTitle}
                  <span className="order-section__count">{finished.length}</span>
                </summary>
                <div className="order-list">
                  {finished.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      busy={busy}
                      t={t}
                      isActionCard={false}
                      onBigAction={() => {}}
                      onCancel={() => {}}
                      openOrder={openOrder}
                      setOpenOrder={setOpenOrder}
                      waMessageFor={waMessageFor}
                      customerWaLink={customerWaLink}
                      statusLabel={statusLabel}
                      placedAt={placedAt}
                    />
                  ))}
                </div>
              </details>
            )}
          </>
        );
      })()}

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

// ===========================================================================
// OrderCard - one order. In the "needs action" section it shows ONE big
// button (confirm for new orders, picked-up for confirmed orders) + a small
// cancel link. In the "finished" section it's compact, read-only.
// ===========================================================================
function OrderCard({
  order,
  busy,
  t,
  isActionCard,
  onBigAction,
  onCancel,
  openOrder,
  setOpenOrder,
  waMessageFor,
  customerWaLink,
  statusLabel,
  placedAt,
}) {
  const isNew = order.status === "new";
  const isConfirmed = order.status === "confirmed";
  const payViaWa = order.payment_method === "via_whatsapp";

  return (
    <div className={`order-card order-card--${order.status}`}>
      {/* header row: id, status, time */}
      <div className="order-card__head">
        <span className="order-card__id">
          #{order.id}
        </span>
        <span className={`pill ${STATUS_CLASSES[order.status] || ""}`}>
          {statusLabel(order.status)}
        </span>
        <span className="order-card__time">{placedAt(order)}</span>
      </div>

      {/* customer + total */}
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

      {/* payment guidance - plain words for what staff should do */}
      {isActionCard && (
        <div className={`order-card__payguide ${payViaWa ? "order-card__payguide--wa" : ""}`}>
          {payViaWa ? `💳 ${t.orders.chipSendQr}` : `💵 ${t.orders.chipPaidAtStore}`}
        </div>
      )}

      {/* items */}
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

      {/* ---- the ONE big button (only in the action section) ---- */}
      {isActionCard && (
        <div className="order-card__big-actions">
          <button
            className="btn btn--primary order-card__big-btn"
            type="button"
            disabled={busy}
            onClick={onBigAction}
          >
            {isNew ? `✓ ${t.orders.bigConfirm}` : t.orders.bigPickedUp}
          </button>
          <button
            className="order-card__cancel-link"
            type="button"
            onClick={onCancel}
          >
            {t.orders.cancelOrder}
          </button>
        </div>
      )}

      {/* WhatsApp link after a status change - big, obvious, then hidden */}
      {openOrder === order.id && (isConfirmed || order.status === "completed" || order.status === "cancelled") && (
        <div className="order-card__notify">
          <p className="admin-form__hint">{t.orders.sentHint}:</p>
          <a
            className="btn btn--whatsapp order-card__big-btn"
            href={customerWaLink(order.customer_phone, waMessageFor(order, order.status))}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.orders.sendWhatsApp}
          </a>
          <button
            className="order-card__cancel-link"
            type="button"
            onClick={() => setOpenOrder(null)}
          >
            {t.orders.closeDetails}
          </button>
        </div>
      )}
    </div>
  );
}
