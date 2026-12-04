"use client";

// ==========================================================================
// ProductManager - the "Products" tab: search, filter, table, add/edit,
// delete. Saves and deletes update the list in place from the API's
// response instead of re-downloading every product.
// ==========================================================================

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useLanguage, format } from "@/lib/i18n";
import { CATEGORY_IDS, salePrice } from "@/lib/products";
import ProductTable from "@/components/admin/ProductTable";
import Pagination, { usePagination } from "@/components/Pagination";
import { useAdmin, ConfirmDialog, ListSkeleton, LoadError } from "@/components/admin/adminKit";

// The form (and next/image previews inside it) loads only when opened.
const ProductForm = dynamic(() => import("@/components/admin/ProductForm"));

export default function ProductManager() {
  const { t } = useLanguage();
  const { api, toast } = useAdmin();

  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search); // typing never waits on filtering
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [editing, setEditing] = useState(null); // null | { product } | { product: null }
  const [deleting, setDeleting] = useState(null); // null | product
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setStatus((s) => (s === "ready" ? s : "loading"));
    try {
      const data = await api("/api/products?admin=1");
      setProducts(data.products || []);
      setStatus("ready");
    } catch (err) {
      if (err.message !== "session-expired") setStatus("error");
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(payload) {
    const id = editing?.product?.id;
    const data = await api("/api/products", {
      method: id ? "PUT" : "POST",
      body: id ? { ...payload, id } : payload,
    });
    const saved = data.product;
    setProducts((list) =>
      saved
        ? id
          ? list.map((p) => (p.id === id ? saved : p))
          : [saved, ...list]
        : list
    );
    if (!saved) load();
    setEditing(null);
    toast(id ? t.admin.savedProduct : t.admin.addedProduct);
  }

  async function handleDelete() {
    const product = deleting;
    setDeleteBusy(true);
    try {
      await api(`/api/products?id=${product.id}`, { method: "DELETE" });
      setProducts((list) => list.filter((p) => p.id !== product.id));
      toast(format(t.admin.deletedProduct, { name: product.name }));
      setDeleting(null);
    } catch (err) {
      if (err.message !== "session-expired") toast(t.admin.actionFailed, "error");
    } finally {
      setDeleteBusy(false);
    }
  }

  const filtered = useMemo(() => {
    const needle = deferredSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (!needle) return true;
      return p.name.toLowerCase().includes(needle) || (p.brand || "").toLowerCase().includes(needle);
    });
  }, [products, deferredSearch, categoryFilter]);

  // Column sorting: click a header for ascending, again for descending.
  // null = the default order from the database (newest first).
  const [sort, setSort] = useState(null); // { key, dir: "asc" | "desc" }
  const toggleSort = useCallback(
    (key) =>
      setSort((s) => (s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" })),
    []
  );
  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const value = {
      name: (p) => p.name.toLowerCase(),
      category: (p) => (t.categories[p.category] || p.category || "").toLowerCase(),
      price: (p) => salePrice(p.price, p.discount_percent),
      stock: (p) => Number(p.stock_qty) || 0,
    }[sort.key];
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const x = value(a), y = value(b);
      return (x < y ? -1 : x > y ? 1 : 0) * dir || a.name.localeCompare(b.name);
    });
  }, [filtered, sort, t]);

  // 20 rows per page; a new search, filter or sort goes back to page 1.
  const tableRef = useRef(null);
  const pager = usePagination(sorted, {
    pageSize: 20,
    resetKey: `${deferredSearch}|${categoryFilter}|${sort?.key}|${sort?.dir}`,
  });

  // Stable callback so memoised table rows don't re-render on every keystroke.
  const openEdit = useCallback((product) => setEditing({ product }), []);

  const isFiltering = search.trim() !== "" || categoryFilter !== "all";

  return (
    <div>
      <div className="admin-bar">
        <p className="admin-form__hint">
          {status === "ready" && format(t.admin.resultsCount, { shown: filtered.length, total: products.length })}
        </p>
        <div className="admin-bar__actions">
          <button className="btn btn--primary" type="button" onClick={() => setEditing({ product: null })}>
            {t.admin.addProduct}
          </button>
        </div>
      </div>

      <div className="admin-filters">
        <input
          type="search"
          placeholder={t.admin.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={t.admin.searchPlaceholder}
          disabled={status !== "ready"}
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label={t.admin.tableCategory}
          disabled={status !== "ready"}
        >
          <option value="all">{t.admin.filterAll}</option>
          {CATEGORY_IDS.map((c) => (
            <option key={c} value={c}>
              {t.categories[c]}
            </option>
          ))}
        </select>
      </div>

      {status === "loading" ? (
        <ListSkeleton rows={5} />
      ) : status === "error" ? (
        <LoadError onRetry={load} />
      ) : products.length === 0 ? (
        <p className="admin-empty">{t.admin.noProducts}</p>
      ) : filtered.length === 0 ? (
        <div className="admin-empty">
          <p>{t.admin.noMatches}</p>
          {isFiltering && (
            <button
              className="btn btn--outline btn--small"
              type="button"
              style={{ marginTop: "1rem" }}
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
              }}
            >
              {t.admin.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div ref={tableRef}>
          <ProductTable products={pager.items} onEdit={openEdit} onDelete={setDeleting} sort={sort} onSort={toggleSort} />
          <Pagination {...pager} scrollTargetRef={tableRef} />
        </div>
      )}

      {editing && (
        <ProductForm initial={editing.product} onSave={handleSave} onCancel={() => setEditing(null)} />
      )}

      {deleting && (
        <ConfirmDialog
          message={format(t.admin.deleteConfirm, { name: deleting.name })}
          confirmLabel={t.admin.confirmDelete}
          cancelLabel={t.admin.keepProduct}
          busyLabel={t.admin.deleting}
          busy={deleteBusy}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
