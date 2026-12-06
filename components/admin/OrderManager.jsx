"use client";

// ==========================================================================
// OrderManager - the "Orders" tab of the admin page.
// --------------------------------------------------------------------------
// Staff see every order, newest first, with status pills:
//   New -> Confirm -> Completed   (or Cancel)
// Every status change also opens a pre-filled WhatsApp message to the
// CUSTOMER's phone (staff just taps send) - that's the notification.
//
// API calls go through useAdmin() (adds the staff token, renews sessions).
// The list polls every 20s while the browser tab is visible, even when
// staff are on another admin tab, so the new-order chime still plays.
// ==========================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import {
  customerConfirmMessage,
  customerCompletedMessage,
  customerCancelledMessage,
} from "@/lib/orderMessages";
import { useAdmin, ConfirmDialog, ListSkeleton, LoadError } from "@/components/admin/adminKit";
import Pagination, { usePagination } from "@/components/Pagination";

// Turn a local phone (012-3456789) into the wa.me format (60123456789)
function customerWaLink(phone, message) {
  let p = String(phone || "").replace(/[^0-9]/g, "");
  // Malaysian numbers: leading 0 becomes country code 60
  if (p.startsWith("0")) p = "6" + p;
  return `https://wa.me/${p}?text=${encodeURIComponent(message)}`;
}

 // Human label for the delivery method stored on the order
  function deliveryLabel(order, tt) {
    return (
      {
        pickup: tt.orders.deliveryPickupShort,
        sriAman: tt.orders.deliverySriAmanShort,
        sarawak: tt.orders.deliverySarawakShort,
        peninsular: tt.orders.deliveryPeninsularShort,
        whatsapp: tt.orders.deliveryWhatsappShort,
        at_pickup: tt.orders.deliveryPickupShort, // old orders before delivery options
      }[order.fulfilment] || order.fulfilment
    );
  }

// Status pill labels + colors
const STATUS_CLASSES = {
  new: "pill--low",      // amber
  confirmed: "pill--ok", // green
  completed: "pill--hidden", // neutral
  cancelled: "pill--out", // red
};

// How often to check for new orders while the browser tab is visible.
const POLL_MS = 20000;

export default function OrderManager({ active }) {
  const { t } = useLanguage();
  const { api, toast } = useAdmin();

  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [busyId, setBusyId] = useState(null); // order with a status change in flight
  // The order whose WhatsApp panel is open (null = closed)
  const [openOrder, setOpenOrder] = useState(null);
  // The order being cancelled (null = dialog closed)
  const [cancelling, setCancelling] = useState(null);
  // The order being deleted from the finished list (null = dialog closed)
  const [deleting, setDeleting] = useState(null);

  // "new" orders already seen - the chime only plays for unseen ones.
  const knownNewIds = useRef(null);

  // --- product map (price verification + item thumbnails) --------------------
  // Fetches the CURRENT shop data once, so each order item can be compared
  // against the live price: if an order's stored price differs from the
  // product's current price, the card shows both - staff instantly see any
  // mismatch (tampering or a price changed after the order was placed).
  // Also keeps each product's photo so order items show a small thumbnail -
  // staff recognise the item at a glance instead of guessing by name.
  const [productMap, setProductMap] = useState(null); // { productId: { price, image } }

  useEffect(() => {
    let cancelled = false;
    api("/api/products?admin=1")
      .then((data) => {
        if (cancelled) return;
        const map = {};
        for (const p of data.products || []) {
          // live price = after discount, same math as the catalogue
          const live =
            p.discount_percent > 0
              ? Math.round(Number(p.price) * (100 - p.discount_percent)) / 100
              : Number(p.price);
          map[p.id] = { price: live, image: p.image_url || "" };
        }
        setProductMap(map);
      })
      .catch(() => {
        // product list unavailable - cards just show the order's own data
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  // --- load / poll ------------------------------------------------------------
  // `quiet` = background poll: no loading state, no error screen.
  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) setStatus((s) => (s === "ready" ? s : "loading"));
      try {
        const data = await api("/api/orders?admin=1");
        const list = data.orders || [];
        const newIds = list.filter((o) => o.status === "new").map((o) => o.id);
        if (knownNewIds.current === null) {
          knownNewIds.current = new Set(newIds); // first load: remember, don't chime
        } else if (newIds.some((id) => !knownNewIds.current.has(id))) {
          newIds.forEach((id) => knownNewIds.current.add(id));
          playChime();
          if (!active) toast(t.orders.newOrderToast);
        }
        setOrders(list);
        setStatus("ready");
      } catch (err) {
        if (!quiet && err.message !== "session-expired") setStatus("error");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [api, active, t]
  );

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll every 20s - but only while the browser tab is visible, and check
  // straight away when staff come back to it. The tab keeps polling while
  // staff are on other admin tabs, so the new-order chime still plays.
  useEffect(() => {
    let timer = null;
    const start = () => {
      clearInterval(timer);
      timer = setInterval(() => load(true), POLL_MS);
    };
    const onVisibility = () => {
      if (document.hidden) {
        clearInterval(timer);
      } else {
        load(true);
        start();
      }
    };
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [load]);

  // Two-tone "ding-dong" chime with the Web Audio API (no sound file).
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
      note(1174, 0.18, 0.35); // dong
      setTimeout(() => ctx.close(), 1000);
    } catch {
      // audio blocked - the visual list still updates
    }
  }

  // --- status change (updates the card in place, then shows WhatsApp) ---------
  async function setStatusAndNotify(order, next) {
    setBusyId(order.id);
    try {
      await api("/api/orders", { method: "PUT", body: { id: order.id, status: next } });
      setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status: next } : o)));
      setOpenOrder(order.id);
      return true;
    } catch (err) {
      if (err.message !== "session-expired") toast(t.admin.actionFailed, "error");
      return false;
    } finally {
      setBusyId(null);
    }
  }

  // --- delete a finished/cancelled order (removes it from the list) ----------
  // The customer already got their cancellation message; this just cleans
  // the archive so old orders don't pile up.
  async function deleteOrder(order) {
    setBusyId(order.id);
    try {
      await api(`/api/orders?id=${order.id}`, { method: "DELETE" });
      setOrders((list) => list.filter((o) => o.id !== order.id));
      toast(t.orders.deletedToast);
    } catch (err) {
      if (err.message !== "session-expired") toast(t.admin.actionFailed, "error");
    } finally {
      setBusyId(null);
    }
  }

  function waMessageFor(order, s) {
    if (s === "confirmed") return customerConfirmMessage(order);
    if (s === "completed") return customerCompletedMessage(order);
    if (s === "cancelled") return customerCancelledMessage(order);
    return "";
  }

  function statusLabel(s) {
    return {
      new: t.orders.statusNew,
      confirmed: t.orders.statusConfirmed,
      completed: t.orders.statusCompleted,
      cancelled: t.orders.statusCancelled,
    }[s] || s;
  }

 

  function placedAt(order) {
    return new Date(order.created_at).toLocaleString();
  }

  const { needsAction, finished } = useMemo(
    () => ({
      needsAction: orders.filter((o) => o.status === "new" || o.status === "confirmed"),
      finished: orders.filter((o) => o.status === "completed" || o.status === "cancelled"),
    }),
    [orders]
  );

  // 10 orders per page in each section. The background poll refreshes the
  // list every 20s, so resetKey stays fixed - staff aren't bounced to page 1.
  const actionRef = useRef(null);
  const finishedRef = useRef(null);
  const actionPager = usePagination(needsAction, { pageSize: 10 });
  const finishedPager = usePagination(finished, { pageSize: 10 });

  const cardProps = { t, openOrder, setOpenOrder, waMessageFor, customerWaLink, statusLabel, placedAt, productMap };

  return (
    <div>
      <div className="admin-bar">
        <div>
          <p className="admin-form__hint">{t.orders.intro}</p>
          <p className="admin-form__hint">🔔 {t.orders.soundHint}</p>
        </div>
        <div className="admin-bar__actions">
          <button className="btn btn--outline btn--small" type="button" onClick={() => load()} disabled={status === "loading"}>
            {t.orders.refresh}
          </button>
        </div>
      </div>

      {status === "loading" ? (
        <ListSkeleton rows={3} variant="card" />
      ) : status === "error" ? (
        <LoadError onRetry={() => load()} />
      ) : orders.length === 0 ? (
        <p className="admin-empty">{t.orders.empty}</p>
      ) : (
        <>
          {needsAction.length > 0 ? (
            <div className="order-section">
              <h2 className="order-section__title">
                ⏳ {t.orders.needsActionTitle}
                <span className="order-section__count">{needsAction.length}</span>
              </h2>
              <div className="order-list" ref={actionRef}>
                {actionPager.items.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    busy={busyId === order.id}
                    isActionCard
                    onBigAction={() => setStatusAndNotify(order, order.status === "new" ? "confirmed" : "completed")}
                    onCancel={() => setCancelling(order)}
                    {...cardProps}
                  />
                ))}
              </div>
              <Pagination {...actionPager} scrollTargetRef={actionRef} />
            </div>
          ) : (
            <p className="admin-empty">✅ {t.orders.emptyAction}</p>
          )}

          {finished.length > 0 && (
            <details className="order-finished">
              <summary className="order-section__title order-section__title--done">
                📦 {t.orders.finishedTitle}
                <span className="order-section__count">{finished.length}</span>
              </summary>
              <div className="order-list" ref={finishedRef}>
                {finishedPager.items.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    busy={busyId === order.id}
                    isActionCard={false}
                    onDelete={() => setDeleting(order)}
                    {...cardProps}
                  />
                ))}
              </div>
              <Pagination {...finishedPager} scrollTargetRef={finishedRef} />
            </details>
          )}
        </>
      )}

      {cancelling && (
        <ConfirmDialog
          message={t.orders.cancelConfirm}
          confirmLabel={t.orders.cancelOrder}
          cancelLabel={t.orders.keepOrder}
          busyLabel={t.admin.saving}
          busy={busyId === cancelling.id}
          onConfirm={async () => {
            if (await setStatusAndNotify(cancelling, "cancelled")) setCancelling(null);
          }}
          onCancel={() => setCancelling(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={t.orders.deleteConfirm}
          confirmLabel={t.admin.delete}
          cancelLabel={t.orders.keepOrder}
          busyLabel={t.admin.saving}
          busy={busyId === deleting.id}
          onConfirm={async () => {
            setDeleting(null);
            await deleteOrder(deleting);
          }}
          onCancel={() => setDeleting(null)}
        />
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
  onDelete,
  openOrder,
  setOpenOrder,
  waMessageFor,
  customerWaLink,
  statusLabel,
  placedAt,
  productMap,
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

      {/* delivery info - what staff need to know to fulfil the order */}
      {isActionCard && (
        <div className="order-card__payguide order-card__delivery">
          <strong>{deliveryLabel(order, t)}</strong>
          {order.shipping_fee > 0 && (
            <span>
              {" "}
              ({t.featured.currencySymbol}
              {Number(order.shipping_fee).toFixed(2)})
            </span>
          )}
          {order.address ? <span className="order-card__address">{"\n"}{order.address}</span> : null}
        </div>
      )}

      {/* items - small photo thumbnail + the order's price; if the product's
          CURRENT shop price differs (changed after ordering, or tampered),
          the live price is shown next to it so staff can verify. */}
      <ul className="order-card__items">
        {(order.items || []).map((item, i) => {
          const product = productMap ? productMap[item.id] : undefined;
          const livePrice = product ? product.price : undefined;
          const known = livePrice !== undefined;
          const differs = known && Math.abs(livePrice - Number(item.price)) > 0.001;
          const image = product?.image;
          return (
            <li key={i}>
              {/* thumbnail - staff recognise the item at a glance */}
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="order-item__thumb"
                  src={image}
                  alt=""
                  loading="lazy"
                />
              ) : null}
              <span className="order-item__name">
                {item.qty} × {item.name}
              </span>
              <span className="order-card__item-price">
                {t.featured.currencySymbol}
                {(item.price * item.qty).toFixed(2)}
                {differs && (
                  <span className="order-card__price-check" title={t.orders.priceChangedHint}>
                    {" "}
                    ({t.orders.priceNow}: {t.featured.currencySymbol}
                    {(livePrice * item.qty).toFixed(2)})
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      {/* ---- the ONE big button (only in the action section) ---- */}
      {isActionCard && (
        <div className="order-card__big-actions">
          <button
            className="btn btn--primary order-card__big-btn"
            type="button"
            disabled={busy}
            aria-busy={busy || undefined}
            onClick={onBigAction}
          >
            {busy ? <span className="spinner spinner--inline" aria-hidden="true" /> : null}
            {isNew ? `✓ ${t.orders.bigConfirm}` : t.orders.bigPickedUp}
          </button>
          <button
            className="order-card__cancel-link"
            type="button"
            disabled={busy}
            onClick={onCancel}
          >
            {t.orders.cancelOrder}
          </button>
        </div>
      )}

      {/* ---- finished/cancelled cards: delete (cleans the archive) ---- */}
      {!isActionCard && onDelete && (
        <div className="order-card__big-actions">
          <button
            className="order-card__cancel-link"
            type="button"
            disabled={busy}
            onClick={onDelete}
          >
            {t.orders.deleteOrder}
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
