"use client";

// ==========================================================================
// Cart - the shopping cart, shared by every page.
// --------------------------------------------------------------------------
// HOW IT WORKS (for teammates):
//   * CartProvider (added in app/layout.js, like LanguageProvider) holds
//     the cart in React state.
//   * The cart is saved to the browser's localStorage after every change,
//     so it survives closing the browser - no account needed.
//   * Any component calls useCart() to read the cart or change it:
//       const { items, count, total, add, setQty, remove, clear } = useCart();
//
// Each cart item snapshots the product's name + price at the moment it was
// added, so the cart total stays correct even if staff change prices later.
// ==========================================================================

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { salePrice } from "@/lib/products";

// localStorage key - same idea as the language choice
const CART_KEY = "beauteeq-cart";

// The React context (how components share the cart)
const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Start empty; restore the saved cart once on mount (in the browser only)
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // localStorage blocked (private mode) - cart just won't persist
    }
  }, []);

  // Save after every change
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  // --- operations -----------------------------------------------------------

  // Add a product (or bump its quantity if it's already in the cart).
  // `product` is the product object from the database/sample data.
  function add(product, qty = 1) {
    setItems((current) => {
      const existing = current.find((i) => i.id === product.id);
      if (existing) {
        return current.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      // Snapshot: what the customer agreed to pay at this moment
      return [
        ...current,
        {
          id: product.id,
          name: product.name,
          brand: product.brand || "",
          price: salePrice(product.price, product.discount_percent),
          image_url: product.image_url || "",
          qty,
        },
      ];
    });
  }

  // Set an exact quantity (0 removes the item)
  function setQty(productId, qty) {
    setItems((current) =>
      qty <= 0
        ? current.filter((i) => i.id !== productId)
        : current.map((i) => (i.id === productId ? { ...i, qty } : i))
    );
  }

  function remove(productId) {
    setItems((current) => current.filter((i) => i.id !== productId));
  }

  function clear() {
    setItems([]);
  }

  // --- derived values ---------------------------------------------------------

  // Total number of items (2 lipsticks + 1 serum = 3)
  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);

  // Total price in RM
  const total = useMemo(
    () => Math.round(items.reduce((sum, i) => sum + i.price * i.qty, 0) * 100) / 100,
    [items]
  );

  const value = { items, count, total, add, setQty, remove, clear };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Components call this to use the cart.
//   const { items, add } = useCart();
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return context;
}
