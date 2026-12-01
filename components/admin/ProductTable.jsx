"use client";

// ==========================================================================
// Product table — the staff's main view: search, category filter, and one
// row per product with price/stock/status at a glance.
// On phones it turns into stacked cards (see globals.css).
// ==========================================================================

import Image from "next/image";
import { useLanguage, format } from "@/lib/i18n";
import { CATEGORY_IDS, salePrice } from "@/lib/products";

export default function ProductTable({ products, onEdit, onDelete }) {
  const { t, language } = useLanguage();

  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th>{t.admin.tableProduct}</th>
          <th>{t.admin.tableCategory}</th>
          <th>{t.admin.tablePrice}</th>
          <th>{t.admin.tableStock}</th>
          <th>{t.admin.tableStatus}</th>
          <th>{t.admin.tableActions}</th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => {
          // Status pill: hidden beats out-of-stock beats low beats ok
          const status =
            !p.is_active ? "hidden" : p.stock_qty === 0 ? "out" : p.stock_qty <= 3 ? "low" : "ok";
          const statusLabel =
            status === "hidden" ? t.admin.hidden
            : status === "out" ? t.catalogue.outOfStock
            : status === "low" ? format(t.catalogue.lowStock, { count: p.stock_qty })
            : t.catalogue.inStock;

          const effective = salePrice(p.price, p.discount_percent);

          return (
            <tr key={p.id}>
              <td>
                <div className="admin-table__product">
                  {p.image_url ? (
                    <Image
                      className="admin-table__thumb"
                      src={p.image_url}
                      alt=""
                      width={48}
                      height={48}
                      unoptimized={p.image_url.startsWith("http")}
                    />
                  ) : null}
                  <div>
                    <span className="admin-table__name">{p.name}</span>
                    {p.brand && <span className="admin-table__brand">{p.brand}</span>}
                  </div>
                </div>
              </td>
              <td>{t.categories[p.category] || p.category}</td>
              <td>
                RM{effective.toFixed(2)}
                {p.discount_percent > 0 && (
                  <span className="product-card__price--old">
                    RM{Number(p.price).toFixed(2)}
                  </span>
                )}
              </td>
              <td>{p.stock_qty}</td>
              <td>
                <span className={`pill pill--${status === "ok" ? "ok" : status}`}>
                  {statusLabel}
                </span>
              </td>
              <td>
                <div className="admin-table__actions">
                  <button className="btn btn--outline btn--small" type="button" onClick={() => onEdit(p)}>
                    {t.admin.edit}
                  </button>
                  <button className="btn btn--danger btn--small" type="button" onClick={() => onDelete(p)}>
                    {t.admin.delete}
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
