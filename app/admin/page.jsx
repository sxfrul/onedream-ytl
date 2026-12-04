"use client";

// ==========================================================================
// /admin - the staff page.
// --------------------------------------------------------------------------
// HOW LOGIN WORKS HERE (simple + robust):
//   * LoginForm POSTs to /api/auth and receives the staff session tokens.
//   * We keep the ACCESS TOKEN in React state + localStorage, and attach
//     it as an Authorization header on EVERY /api/products call. The page
//     does not depend on the Supabase browser client or its session
//     restore - one code path, no races.
//   * "Remember me" = the token in localStorage; sessions last 1 hour, and
//     /api/auth/refresh (called on load) renews an expired one.
// ==========================================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage, format } from "@/lib/i18n";
import { CATEGORY_IDS } from "@/lib/products";
import LoginForm from "@/components/admin/LoginForm";
import ProductTable from "@/components/admin/ProductTable";
import ProductForm from "@/components/admin/ProductForm";
import BannerManager from "@/components/admin/BannerManager";
import PromotionManager from "@/components/admin/PromotionManager";
import OrderManager from "@/components/admin/OrderManager";
import TableSkeleton from "@/components/admin/TableSkeleton";

// localStorage keys for the staff session
const TOKEN_KEY = "beauteeq-admin-token";
const REFRESH_KEY = "beauteeq-admin-refresh";

export default function AdminPage() {
  const { t } = useLanguage();

  // "checking" → "login" → "ready"
  const [authState, setAuthState] = useState("checking");
  // The staff session (kept in state while the page is open)
  const [token, setToken] = useState(null);

  const [products, setProducts] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true); // true until the first load finishes

  // which section of the admin is open: "products" (default) or "banners"
  const [tab, setTab] = useState("products");

  // filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // the add/edit panel (null = closed; { mode: "new" } or { mode: "edit", product })
  const [editing, setEditing] = useState(null);

  // the delete confirmation ({ product } = asking, null = closed)
  const [deleting, setDeleting] = useState(null);

  // --- restore a remembered session on load ------------------------------
  useEffect(() => {
    try {
      const saved = localStorage.getItem(TOKEN_KEY);
      const savedRefresh = localStorage.getItem(REFRESH_KEY);
      if (saved) {
        setToken(saved);
        setAuthState("ready");
        return;
      }
      if (savedRefresh) {
        // Access token expired - try to renew it with the refresh token.
        fetch("/api/auth", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: savedRefresh }),
        })
          .then((r) => r.json())
          .then((data) => {
            if (data.ok) {
              localStorage.setItem(TOKEN_KEY, data.accessToken);
              if (data.refreshToken) {
                localStorage.setItem(REFRESH_KEY, data.refreshToken);
              }
              setToken(data.accessToken);
              setAuthState("ready");
            } else {
              localStorage.removeItem(REFRESH_KEY);
              setAuthState("login");
            }
          })
          .catch(() => setAuthState("login"));
        return;
      }
    } catch {
      // localStorage unavailable - just show the login form
    }
    setAuthState("login");
  }, []);

  // Called by LoginForm with fresh tokens
  function handleLogin({ accessToken, refreshToken }) {
    try {
      localStorage.setItem(TOKEN_KEY, accessToken);
      localStorage.setItem(REFRESH_KEY, refreshToken);
    } catch {
      // private mode - login still works for this page view
    }
    setToken(accessToken);
    setAuthState("ready");
  }

  // --- auth header helper ---------------------------------------------------
  function authHeaders() {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // --- load the full list ----------------------------------------------------
  const loadProducts = useCallback(async () => {
    setLoadError(false);
    setLoading(true);
    try {
      const res = await fetch("/api/products?admin=1", { headers: authHeaders() });
      if (res.status === 401) {
        // session expired - forget it, back to login
        try {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(REFRESH_KEY);
        } catch {}
        setToken(null);
        setAuthState("login");
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProducts(data.products);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (authState === "ready" && token) loadProducts();
  }, [authState, token, loadProducts]);

  // --- create / update ----------------------------------------------------------
  async function handleSave(payload) {
    const isUpdate = editing?.mode === "edit" && editing.product?.id;
    const res = await fetch("/api/products", {
      method: isUpdate ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(isUpdate ? { ...payload, id: editing.product.id } : payload),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "save-failed");
    }
    setEditing(null);
    await loadProducts(); // refresh the list
  }

  // --- delete ----------------------------------------------------------------------
  async function handleDelete() {
    const id = deleting?.product?.id;
    setDeleting(null); // close the dialog immediately
    if (!id) return;
    await fetch(`/api/products?id=${id}`, { method: "DELETE", headers: authHeaders() });
    await loadProducts();
  }

  // --- logout --------------------------------------------------------------------
  async function handleLogout() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_KEY);
    } catch {}
    setToken(null);
    setProducts([]);
    setAuthState("login");
  }

  // --- filtered list for the table ---------------------------------------------------
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      const matchesSearch =
        !needle ||
        p.name.toLowerCase().includes(needle) ||
        (p.brand || "").toLowerCase().includes(needle);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, categoryFilter]);

  // =========================================================================
  // render
  // =========================================================================

  if (authState === "checking") {
    return (
      <div className="admin-login">
        <span className="admin-spinner" role="status" aria-label="Loading" />
      </div>
    );
  }

  if (authState === "login") {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="admin-page">
      <div className="container">
        {/* bar shared by both tabs: title + logout (add buttons live in tabs) */}
        <div className="admin-bar">
          <h1 className="admin-bar__title">{t.admin.title}</h1>
          <div className="admin-bar__actions">
            <button className="btn btn--outline" type="button" onClick={handleLogout}>
              {t.admin.logout}
            </button>
          </div>
        </div>

        {/* tab switcher: Products | Banners | Promotions | Orders */}
        <div className="admin-tabs" role="tablist" aria-label={t.admin.title}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "products"}
            className={`admin-tabs__tab ${tab === "products" ? "admin-tabs__tab--active" : ""}`}
            onClick={() => setTab("products")}
          >
            {t.banners.tabProducts}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "banners"}
            className={`admin-tabs__tab ${tab === "banners" ? "admin-tabs__tab--active" : ""}`}
            onClick={() => setTab("banners")}
          >
            {t.banners.tabTitle}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "promotions"}
            className={`admin-tabs__tab ${tab === "promotions" ? "admin-tabs__tab--active" : ""}`}
            onClick={() => setTab("promotions")}
          >
            {t.promoAdmin.tabTitle}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "orders"}
            className={`admin-tabs__tab ${tab === "orders" ? "admin-tabs__tab--active" : ""}`}
            onClick={() => setTab("orders")}
          >
            {t.orders.tabTitle}
          </button>
        </div>

        {tab === "banners" ? (
          <BannerManager token={token} />
        ) : tab === "promotions" ? (
          <PromotionManager token={token} />
        ) : tab === "orders" ? (
          <OrderManager token={token} />
        ) : (
          <>
            {/* product manager (unchanged) */}
            <div className="admin-bar">
              <div className="admin-bar__actions">
                <button className="btn btn--primary" type="button" onClick={() => setEditing({ mode: "new" })}>
                  {t.admin.addProduct}
                </button>
              </div>
            </div>

            {/* search + category filter */}
            <div className="admin-filters">
              <input
                type="search"
                placeholder={t.admin.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t.admin.searchPlaceholder}
              />
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label={t.admin.tableCategory}>
                <option value="all">{t.admin.filterAll}</option>
                {CATEGORY_IDS.map((c) => (
                  <option key={c} value={c}>
                    {t.categories[c]}
                  </option>
                ))}
              </select>
            </div>

            {/* list */}
            {loading ? (
              <TableSkeleton rows={5} />
            ) : loadError ? (
              <div className="admin-empty">
                <p>{t.admin.loadError}</p>
                <div className="admin-form__buttons" style={{ justifyContent: "center" }}>
                  <button className="btn btn--primary" type="button" onClick={loadProducts}>
                    {t.admin.retry}
                  </button>
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <p className="admin-empty">{products.length === 0 ? t.admin.noProducts : t.promotions.empty}</p>
            ) : (
              <ProductTable
                products={filtered}
                onEdit={(product) => setEditing({ mode: "edit", product })}
                onDelete={(product) => setDeleting({ product })}
              />
            )}
          </>
        )}
      </div>

      {/* add / edit panel */}
      {editing && (
        <ProductForm
          initial={editing.mode === "edit" ? editing.product : null}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {/* delete confirmation */}
      {deleting && (
        <div className="admin-confirm" role="alertdialog" aria-modal="true">
          <div className="admin-confirm__card">
            <p>{format(t.admin.deleteConfirm, { name: deleting.product.name })}</p>
            <div className="admin-confirm__buttons">
              <button className="btn btn--outline" type="button" onClick={() => setDeleting(null)}>
                {t.admin.keepProduct}
              </button>
              <button className="btn btn--danger" type="button" onClick={handleDelete}>
                {t.admin.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
