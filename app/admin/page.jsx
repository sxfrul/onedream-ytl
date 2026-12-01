"use client";

// ==========================================================================
// /admin — the staff page.
// --------------------------------------------------------------------------
// FLOW:
//   1. On load, ask /api/auth whether someone is already logged in
//      (Supabase sessions persist, so staff stay logged in on their phones).
//   2. If not → show the login form.
//   3. If yes → load the full product list and show the manager:
//      search + category filter, table, add/edit form, delete confirmation.
//
// All writes go through /api/products (which re-checks the staff session
// server-side). Everything is translated EN/BM like the rest of the site.
// ==========================================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLanguage, format } from "@/lib/i18n";
import { CATEGORY_IDS } from "@/lib/products";
import LoginForm from "@/components/admin/LoginForm";
import ProductTable from "@/components/admin/ProductTable";
import ProductForm from "@/components/admin/ProductForm";

export default function AdminPage() {
  const { t } = useLanguage();

  // "checking" → "login" → "ready"
  const [authState, setAuthState] = useState("checking");

  const [products, setProducts] = useState([]);
  const [loadError, setLoadError] = useState(false);

  // filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // the add/edit panel (null = closed; { mode: "new" } or { mode: "edit", product })
  const [editing, setEditing] = useState(null);

  // the delete confirmation ({ product } = asking, null = closed)
  const [deleting, setDeleting] = useState(null);

  // --- check existing session on load -------------------------------------
  useEffect(() => {
    // supabase-js restores a saved session by itself; ask it if there is one.
    supabase.auth.getSession().then(({ data }) => {
      setAuthState(data.session ? "ready" : "login");
    });
  }, []);

  // --- load the full list -----------------------------------------------------
  const loadProducts = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await fetch("/api/products?admin=1");
      if (res.status === 401) {
        // session expired — back to login
        setAuthState("login");
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProducts(data.products);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    if (authState === "ready") loadProducts();
  }, [authState, loadProducts]);

  // --- the staff session token, attached to every write ------------------------
  // getSession() is async in current supabase-js, so the helpers below
  // await it. The token proves "a staff member is signed in" to the API.
  async function authHeaders() {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // --- create / update ----------------------------------------------------------
  async function handleSave(payload) {
    const isUpdate = editing?.mode === "edit" && editing.product?.id;
    const res = await fetch("/api/products", {
      method: isUpdate ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", ...(await authHeaders()) },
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
    await fetch(`/api/products?id=${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    await loadProducts();
  }

  // --- logout --------------------------------------------------------------------
  async function handleLogout() {
    await supabase.auth.signOut();
    await fetch("/api/auth", { method: "DELETE" }).catch(() => {});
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
        <p className="admin-login__intro">{t.catalogue.loading}</p>
      </div>
    );
  }

  if (authState === "login") {
    return <LoginForm onSuccess={() => setAuthState("ready")} />;
  }

  return (
    <div className="admin-page">
      <div className="container">
        {/* top bar */}
        <div className="admin-bar">
          <h1 className="admin-bar__title">{t.admin.title}</h1>
          <div className="admin-bar__actions">
            <button className="btn btn--primary" type="button" onClick={() => setEditing({ mode: "new" })}>
              {t.admin.addProduct}
            </button>
            <button className="btn btn--outline" type="button" onClick={handleLogout}>
              {t.admin.logout}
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
        {loadError ? (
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
