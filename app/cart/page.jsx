"use client";

// ==========================================================================
// /cart - the customer's cart + checkout, one mobile-first page.
// --------------------------------------------------------------------------
// FLOW (pickup only - no delivery for now):
//   1. Cart items with +/- quantity, remove, running total.
//   2. Below the items: the checkout form - name + phone number.
//   3. "Place order" POSTs to /api/orders (public - no login needed).
//   4. Success screen: order number, pickup address, and a WhatsApp
//      summary link so the shop gets an instant heads-up.
// The cart lives in localStorage (lib/cart.js) - no accounts anywhere.
// ==========================================================================

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage, format } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { shopInfo, whatsappLink } from "@/data/shopInfo";
import { shopNewOrderMessage } from "@/lib/orderMessages";

export default function CartPage() {
  const { t } = useLanguage();
  const { items, count, total, setQty, remove, clear } = useCart();

  // Form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  // Payment choice: "in_store" (cash/QR at counter) or "via_whatsapp"
  // (staff sends a QR code in the chat)
  const [paymentMethod, setPaymentMethod] = useState("in_store");
  const [error, setError] = useState(null);
  // Sold-out items from the server's stock check: [{ name, stock }, ...]
  const [stockIssues, setStockIssues] = useState(null);
  const [busy, setBusy] = useState(false);
  // null | placing | done(number)
  const [placed, setPlaced] = useState(null);
  // Order details kept for the success screen (cart is cleared by then)
  const [orderInfo, setOrderInfo] = useState(null);

  const currency = t.featured.currencySymbol;

  // --- submit the order ----------------------------------------------------
  async function placeOrder(e) {
    e.preventDefault();
    setError(null);
    setStockIssues(null);

    if (!name.trim()) return setError(t.cart.errName);
    const cleanPhone = phone.replace(/[^0-9+]/g, "");
    if (cleanPhone.replace(/\D/g, "").length < 8) return setError(t.cart.errPhone);

    setBusy(true);
    try {
      // Capture order details BEFORE clearing the cart (total resets to 0)
      const orderDetails = {
        name: name.trim(),
        phone: cleanPhone,
        total: total.toFixed(2),
        items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        payment: paymentMethod, // "in_store" | "via_whatsapp"
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: orderDetails.name,
          customer_phone: orderDetails.phone,
          payment_method: paymentMethod,
          items: orderDetails.items,
          total,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Sold-out items get a clear, actionable message; other errors
        // fall back to the generic one.
        if (data.error === "item-out-of-stock" && Array.isArray(data.items)) {
          setStockIssues(data.items);
        } else {
          throw new Error(data.error || "order-failed");
        }
        return;
      }

      clear(); // empty the cart
      setPlaced(data.order.id);
      setOrderInfo({ ...orderDetails, id: data.order.id }); // for the success screen
    } catch {
      setError(t.cart.errSubmit);
    } finally {
      setBusy(false);
    }
  }

  // --- success screen --------------------------------------------------------
  if (placed !== null && orderInfo) {
    // Pre-filled WhatsApp summary to the SHOP - formatted with items,
    // total and payment method so staff instantly understand it.
    const waToShop = whatsappLink(
      shopNewOrderMessage({ ...orderInfo, items: orderInfo.items, total: Number(orderInfo.total) })
    );

    return (
      <div className="catalogue">
        <div className="container cart-page">
          <div className="cart-success">
            <div className="cart-success__check" aria-hidden="true">✓</div>
            <h1 className="section-head__title">{t.cart.orderPlacedTitle}</h1>
            <p className="cart-success__text">
              {format(t.cart.orderPlacedText, { id: placed, phone: orderInfo.phone })}
            </p>
            <p className="cart-success__pickup">
              <strong>{t.cart.pickupAt}</strong>
              <br />
              {shopInfo.addressLines.join(", ")}
            </p>
            {/* Optional: also ping the shop on WhatsApp right away */}
            <a
              className="btn btn--whatsapp cart-success__wa"
              href={waToShop}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.header.whatsapp}
            </a>
            <div className="cart-success__actions">
              <Link href="/" className="btn btn--outline">
                {t.cart.newOrder}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- empty cart ---------------------------------------------------------------
  if (items.length === 0) {
    return (
      <div className="catalogue">
        <div className="container cart-page">
          <div className="catalogue__head">
            <span className="eyebrow">{t.cart.cartTitle}</span>
            <h1 className="section-head__title">{t.cart.cartTitle}</h1>
          </div>
          <div className="admin-empty">
            <p>{t.cart.cartEmpty}</p>
            <p className="admin-form__hint">{t.cart.cartEmptyHint}</p>
            <div className="cart-page__actions">
              <Link href="/makeup" className="btn btn--primary">
                {t.cart.browseProducts}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- cart + checkout -----------------------------------------------------------
  return (
    <div className="catalogue">
      <div className="container cart-page">
        <div className="catalogue__head">
          <span className="eyebrow">{t.cart.cartTitle}</span>
          <h1 className="section-head__title">{t.cart.cartTitle}</h1>
        </div>

        <div className="cart-layout">
          {/* ---- items ---- */}
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <div className="cart-item__thumb">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      width={80}
                      height={80}
                      unoptimized={item.image_url.startsWith("http")}
                    />
                  ) : null}
                </div>

                <div className="cart-item__info">
                  {item.brand && <span className="product-card__brand">{item.brand}</span>}
                  <span className="cart-item__name">{item.name}</span>
                  <span className="cart-item__price">
                    {currency}
                    {item.price.toFixed(2)}
                  </span>
                </div>

                <div className="cart-item__controls">
                  <div className="cart-item__qty">
                    <button
                      type="button"
                      aria-label={t.cart.decreaseQty}
                      onClick={() => setQty(item.id, item.qty - 1)}
                    >
                      −
                    </button>
                    <span aria-label={t.cart.quantity}>{item.qty}</span>
                    <button
                      type="button"
                      aria-label={t.cart.increaseQty}
                      onClick={() => setQty(item.id, item.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="cart-item__remove"
                    onClick={() => remove(item.id)}
                  >
                    {t.cart.removeItem}
                  </button>
                </div>
              </div>
            ))}

            <p className="cart-total">
              {count === 1 ? t.cart.itemCountOne : format(t.cart.itemCount, { count })}
              <span className="cart-total__amount">
                {t.cart.total}: {currency}
                {total.toFixed(2)}
              </span>
            </p>
          </div>

          {/* ---- checkout form ---- */}
          <form className="cart-checkout" onSubmit={placeOrder}>
            <h2 className="cart-checkout__title">{t.cart.checkoutTitle}</h2>

            {error && (
              <p className="admin-form__error" role="alert">
                {error}
              </p>
            )}

            {/* Sold-out items: clear list + the fix (lower the quantity) */}
            {stockIssues && stockIssues.length > 0 && (
              <div className="cart-stock-warning" role="alert">
                <p className="cart-stock-warning__title">{t.cart.stockProblemTitle}</p>
                <ul>
                  {stockIssues.map((item) => (
                    <li key={item.name}>
                      {item.name}
                      {item.stock === 0
                        ? t.cart.stockProblemGone
                        : format(t.cart.stockProblemLeft, { count: item.stock })}
                    </li>
                  ))}
                </ul>
                <p className="admin-form__hint">{t.cart.stockProblemHint}</p>
              </div>
            )}

            <div className="admin-form__field">
              <label htmlFor="co-name">{t.cart.nameLabel}</label>
              <input
                id="co-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="admin-form__field">
              <label htmlFor="co-phone">{t.cart.phoneLabel}</label>
              <input
                id="co-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="012-345 6789"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <p className="admin-form__hint">{t.cart.phoneHint}</p>
            </div>

            {/* Pickup box - the only fulfilment option for now */}
            {/* Pickup box - the only fulfilment option for now */}
            <div className="cart-checkout__pickup">
              <strong>{t.cart.pickupLabel}</strong>
              <p className="cart-checkout__address">{shopInfo.addressLines.join(", ")}</p>
            </div>

            {/* Payment choice: in store, or via WhatsApp (staff sends QR) */}
            <fieldset className="cart-payment">
              <legend>{t.cart.paymentTitle}</legend>

              <label className={`cart-payment__option ${paymentMethod === "in_store" ? "cart-payment__option--active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="in_store"
                  checked={paymentMethod === "in_store"}
                  onChange={() => setPaymentMethod("in_store")}
                />
                <span>
                  <strong>{t.cart.payInStore}</strong>
                  <span className="admin-form__hint">{t.cart.payInStoreHint}</span>
                </span>
              </label>

              <label className={`cart-payment__option ${paymentMethod === "via_whatsapp" ? "cart-payment__option--active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="via_whatsapp"
                  checked={paymentMethod === "via_whatsapp"}
                  onChange={() => setPaymentMethod("via_whatsapp")}
                />
                <span>
                  <strong>{t.cart.payViaWhatsapp}</strong>
                  <span className="admin-form__hint">{t.cart.payViaWhatsappHint}</span>
                </span>
              </label>
            </fieldset>

            <button className="btn btn--primary cart-checkout__submit" type="submit" disabled={busy}>
              {busy ? t.cart.placing : t.cart.placeOrder}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
