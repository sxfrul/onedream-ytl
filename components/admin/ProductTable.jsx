"use client";

// ==========================================================================
// Product table - one row per product with price and stock at a glance.
// Hidden products are greyed out with a small "Hidden" tag by the name.
// On phones it turns into stacked cards (see globals.css).
// Memoised: typing in the search box doesn't re-render unchanged rows.
// ==========================================================================

import { memo } from "react";
import Image from "next/image";
import { useLanguage } from "@/lib/i18n";
import { salePrice } from "@/lib/products";

const LOW_STOCK = 5;

// Clickable header: ascending -> descending. aria-sort tells screen readers.
function SortHeader({ label, sortKey, sort, onSort }) {
  const active = sort?.key === sortKey;
  const dir = active ? sort.dir : null;
  return (
    <th aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"}>
      <button type="button" className={`admin-table__sort ${active ? "admin-table__sort--active" : ""}`} onClick={() => onSort(sortKey)}>
        {label}
        <span className="admin-table__sort-icon" aria-hidden="true">
          {dir === "asc" ? "▲" : dir === "desc" ? "▼" : "↕"}
        </span>
      </button>
    </th>
  );
}

function ProductTable({ products, onEdit, onDelete, sort, onSort }) {
  const { t } = useLanguage();
  const header = (label, key) => <SortHeader label={label} sortKey={key} sort={sort} onSort={onSort} />;

  return (
    <table className="admin-table">
      <thead>
        <tr>
          {header(t.admin.tableProduct, "name")}
          {header(t.admin.tableCategory, "category")}
          {header(t.admin.tablePrice, "price")}
          {header(t.admin.tableStock, "stock")}
          <th>
            <span className="visually-hidden">{t.admin.tableActions}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <ProductRow key={p.id} p={p} t={t} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </tbody>
    </table>
  );
}

const ProductRow = memo(function ProductRow({ p, t, onEdit, onDelete }) {
  const effective = salePrice(p.price, p.discount_percent);
  const stock = Number(p.stock_qty) || 0;

  return (
    <tr className={p.is_active ? "" : "admin-table__row--hidden"}>
      <td data-label={t.admin.tableProduct}>
        <div className="admin-table__product">
          {p.image_url ? (
            <Image
              className="admin-table__thumb"
              src={p.image_url}
              alt=""
              width={48}
              height={48}
              sizes="48px"
              unoptimized={p.image_url.startsWith("http")}
            />
          ) : (
            <span className="admin-table__thumb admin-table__thumb--empty" aria-hidden="true" />
          )}
          <div>
            <span className="admin-table__name">
              {p.name}
              {!p.is_active && <span className="pill pill--hidden admin-table__stock-pill">{t.admin.hidden}</span>}
            </span>
            {p.brand && <span className="admin-table__brand">{p.brand}</span>}
          </div>
        </div>
      </td>
      <td data-label={t.admin.tableCategory}>{t.categories[p.category] || p.category}</td>
      <td data-label={t.admin.tablePrice}>
        RM{effective.toFixed(2)}
        {p.discount_percent > 0 && (
          <span className="product-card__price--old">RM{Number(p.price).toFixed(2)}</span>
        )}
      </td>
      <td data-label={t.admin.tableStock}>
        {stock}
        {stock === 0 ? (
          <span className="pill pill--out admin-table__stock-pill">{t.admin.stockOut}</span>
        ) : stock <= LOW_STOCK ? (
          <span className="pill pill--low admin-table__stock-pill">{t.admin.stockLow}</span>
        ) : null}
      </td>
      <td>
        <div className="admin-table__actions">
          <button className="btn btn--outline btn--small" type="button" onClick={() => onEdit(p)} aria-label={`${t.admin.edit}: ${p.name}`}>
            {t.admin.edit}
          </button>
          <button className="btn btn--danger btn--small" type="button" onClick={() => onDelete(p)} aria-label={`${t.admin.delete}: ${p.name}`}>
            {t.admin.delete}
          </button>
        </div>
      </td>
    </tr>
  );
});

export default memo(ProductTable);
