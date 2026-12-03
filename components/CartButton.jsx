"use client";

// ==========================================================================
// CartButton - the "Add to cart" button, used in two places:
//   * variant="card"   - small overlay button on product cards (over the
//                        photo, so it doesn't fight the card's link)
//   * variant="page"   - big button on the product page, next to WhatsApp
// A tiny "Added!" flash confirms the tap without leaving the page.
// ==========================================================================

import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useLanguage } from "@/lib/i18n";

export default function CartButton({ product, variant = "card" }) {
  const { t } = useLanguage();
  const { add } = useCart();
  const [flash, setFlash] = useState(false);

  function handleAdd(e) {
    // On cards: stop the click from ALSO opening the product page link
    if (e && e.preventDefault) {
      e.preventDefault();
      e.stopPropagation();
    }
    add(product);
    // brief "Added!" feedback
    setFlash(true);
    setTimeout(() => setFlash(false), 1200);
  }

  if (variant === "page") {
    return (
      <button
        type="button"
        className="btn btn--primary cart-add-btn"
        onClick={handleAdd}
      >
        {flash ? t.cart.added : t.cart.addToCart}
      </button>
    );
  }

  // Card overlay: compact pill over the photo's bottom-right corner
  return (
    <button
      type="button"
      className={`product-card__add ${flash ? "product-card__add--flash" : ""}`}
      aria-label={t.cart.addToCart}
      onClick={handleAdd}
    >
      {flash ? "✓" : "+"}
    </button>
  );
}
