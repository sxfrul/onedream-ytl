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
  // Payment: via WhatsApp only (staff send the QR in the chat).
  // Kept as state-shaped constant so the payload/API stay compatible if
  // more options return later.
  const paymentMethod = "via_whatsapp";

  // Delivery choice (pickup stays the default). Each option has a fee and
  // a max-item cap; the address is required for delivered orders.
  const [delivery, setDelivery] = useState("pickup");
  const [address, setAddress] = useState("");
  const [error, setError] = useState(null);
  // Sold-out items from the server's stock check: [{ name, stock }, ...]
  const [stockIssues, setStockIssues] = useState(null);
  const [busy, setBusy] = useState(false);
  // null | placing | done(number)
  const [placed, setPlaced] = useState(null);
  // Order details kept for the success screen (cart is cleared by then)
  const [orderInfo, setOrderInfo] = useState(null);

  const currency = t.featured.currencySymbol;

  // The delivery options. Fees and item caps are the shop's rules; the
  // "whatsapp" option is for outside-Malaysia/custom cases (staff arrange
  // the actual postage cost in the chat - shown as "add on upon WhatsApp").
  const DELIVERY_OPTIONS = {
    pickup: { fee: 0 },
    sriAman: { fee: 5, maxItems: null },
    sarawak: { fee: 10, maxItems: 3 },
    peninsular: { fee: 15, maxItems: 2 },
    whatsapp: { fee: 0, maxItems: null },
  };

  const deliveryOption = DELIVERY_OPTIONS[delivery] || DELIVERY_OPTIONS.pickup;
  const shippingFee = deliveryOption.fee;
  // Grand total = items + delivery fee
  const grandTotal = Math.round((total + shippingFee) * 100) / 100;
  // Total item count (for the max-items caps: 2 lipsticks + 1 serum = 3)
  const itemCount = items.reduce((sum, i) => sum + i.qty, 0);
  const overItemCap =
    deliveryOption.maxItems !== null && itemCount > deliveryOption.maxItems;

  // --- submit the order ----------------------------------------------------
  async function placeOrder(e) {
    e.preventDefault();
    setError(null);
    setStockIssues(null);

    if (!name.trim()) return setError(t.cart.errName);
    const cleanPhone = phone.replace(/[^0-9+]/g, "");
    if (cleanPhone.replace(/\D/g, "").length < 8) return setError(t.cart.errPhone);
    // Delivered orders need somewhere to deliver to
    if (delivery !== "pickup" && delivery !== "whatsapp" && !address.trim()) {
      return setError(t.cart.errAddress);
    }

    setBusy(true);
    try {
      // Capture order details BEFORE clearing the cart (total resets to 0)
      const orderDetails = {
        name: name.trim(),
        phone: cleanPhone,
        total: grandTotal.toFixed(2),
        items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        payment: paymentMethod, // "in_store" | "via_whatsapp"
        delivery,
        shippingFee,
        address: address.trim(),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: orderDetails.name,
          customer_phone: orderDetails.phone,
          payment_method: paymentMethod,
          items: orderDetails.items,
          total: grandTotal,
          fulfilment: delivery,
          shipping_fee: shippingFee,
          address: address.trim(),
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
      shopNewOrderMessage({
        ...orderInfo,
        items: orderInfo.items,
        total: Number(orderInfo.total),
        // map the cart's field names onto the message builder's
        fulfilment: orderInfo.delivery,
        shipping_fee: orderInfo.shippingFee,
        address: orderInfo.address,
      })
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

            {/* Payment QR: customer scans, pays, then sends proof on WhatsApp */}
            <div className="cart-success__qr">
              <p>
                <strong>{t.cart.scanToPay}</strong>
              </p>
              <Image
                src="/images/qr.jpeg"
                alt={t.cart.scanToPay}
                width={240}
                height={240}
                priority
                style={{ width: "240px", height: "auto", margin: "0 auto", display: "block" }}
              />
              <p className="admin-form__hint">{t.cart.sendProofHint}</p>
            </div>

            <a
              className="btn btn--whatsapp cart-success__wa"
              href={waToShop}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.cart.sendProofButton}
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
            {/* Delivery fee + grand total (only when a delivery option is picked) */}
            {shippingFee > 0 && (
              <p className="cart-total cart-total--shipping">
                {format(t.cart.deliveryFee, { fee: shippingFee.toFixed(2) })}
                <span className="cart-total__amount">
                  {t.cart.grandTotal}: {currency}
                  {grandTotal.toFixed(2)}
                </span>
              </p>
            )}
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

            {/* Delivery choice: pickup, or delivery with the shop's fees/caps */}
            <fieldset className="cart-delivery">
              <legend>{t.cart.deliveryTitle}</legend>

              <label className={`cart-delivery__option ${delivery === "pickup" ? "cart-delivery__option--active" : ""}`}>
                <input
                  type="radio"
                  name="delivery"
                  value="pickup"
                  checked={delivery === "pickup"}
                  onChange={() => setDelivery("pickup")}
                />
                <span>
                  <strong>{t.cart.deliveryPickup}</strong>
                  <span className="admin-form__hint">{t.cart.deliveryPickupHint}</span>
                </span>
              </label>

              <label className={`cart-delivery__option ${delivery === "sriAman" ? "cart-delivery__option--active" : ""}`}>
                <input
                  type="radio"
                  name="delivery"
                  value="sriAman"
                  checked={delivery === "sriAman"}
                  onChange={() => setDelivery("sriAman")}
                />
                <span>
                  <strong>{t.cart.deliverySriAman}</strong>
                  <span className="admin-form__hint">{t.cart.deliverySriAmanHint}</span>
                </span>
              </label>

              <label className={`cart-delivery__option ${delivery === "sarawak" ? "cart-delivery__option--active" : ""}`}>
                <input
                  type="radio"
                  name="delivery"
                  value="sarawak"
                  checked={delivery === "sarawak"}
                  onChange={() => setDelivery("sarawak")}
                />
                <span>
                  <strong>{t.cart.deliverySarawak}</strong>
                  <span className="admin-form__hint">{t.cart.deliverySarawakHint}</span>
                </span>
              </label>

              <label className={`cart-delivery__option ${delivery === "peninsular" ? "cart-delivery__option--active" : ""}`}>
                <input
                  type="radio"
                  name="delivery"
                  value="peninsular"
                  checked={delivery === "peninsular"}
                  onChange={() => setDelivery("peninsular")}
                />
                <span>
                  <strong>{t.cart.deliveryPeninsular}</strong>
                  <span className="admin-form__hint">{t.cart.deliveryPeninsularHint}</span>
                </span>
              </label>

              <label className={`cart-delivery__option ${delivery === "whatsapp" ? "cart-delivery__option--active" : ""}`}>
                <input
                  type="radio"
                  name="delivery"
                  value="whatsapp"
                  checked={delivery === "whatsapp"}
                  onChange={() => setDelivery("whatsapp")}
                />
                <span>
                  <strong>{t.cart.deliveryWhatsapp}</strong>
                  <span className="admin-form__hint">{t.cart.deliveryWhatsappHint}</span>
                </span>
              </label>
            </fieldset>

            {/* Max-item cap warning (e.g. postage limits) */}
            {overItemCap && (
              <p className="cart-stock-warning" role="alert">
                {format(t.cart.deliveryItemCap, { max: deliveryOption.maxItems, count: itemCount })}
              </p>
            )}

            {/* Delivery address (needed for all delivered options) */}
            {delivery !== "pickup" && delivery !== "whatsapp" && (
              <div className="admin-form__field">
                <label htmlFor="co-address">{t.cart.addressLabel}</label>
                <textarea
                  id="co-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.cart.addressPlaceholder}
                />
              </div>
            )}

            {/* Payment: via WhatsApp only - staff send the QR in the chat.
                (The in-store option can return later by re-adding the
                radio choice; the payment_method values stay compatible.) */}
            <div className="cart-checkout__pickup">
              <strong>💳 {t.cart.payViaWhatsapp}</strong>
              <p className="admin-form__hint">{t.cart.payViaWhatsappHint}</p>
            </div>

            <button className="btn btn--primary cart-checkout__submit" type="submit" disabled={busy}>
              {busy ? t.cart.placing : t.cart.placeOrder}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
