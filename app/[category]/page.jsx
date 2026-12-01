"use client";

// ==========================================================================
// Catalogue page — /makeup, /skincare, /fragrance, /shoes, /bags.
// One dynamic route renders ALL five categories from this single file:
// the category comes from the URL ([category]).
//
// It loads products live from the database (lib/products.js), so anything
// the staff saves in /admin appears here immediately after refresh.
// If the database isn't configured yet, sample products are shown.
// =========================================================================/

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLanguage } from "@/lib/i18n";
import { CATEGORY_IDS, getProductsByCategory } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import ProductDialog from "@/components/ProductDialog";

// Fetching happens client-side so the language + loading states work.
export default function CataloguePage() {
  const params = useParams();
  const { t } = useLanguage();

  const category = params.category; // e.g. "makeup"
  const isValid = CATEGORY_IDS.includes(category);

  const [products, setProducts] = useState([]);
  const [state, setState] = useState(isValid ? "loading" : "error");
  const [selected, setSelected] = useState(null); // product shown in the dialog

  useEffect(() => {
    if (!isValid) return;
    let cancelled = false;

    getProductsByCategory(category).then(({ products: list }) => {
      if (cancelled) return;
      setProducts(list);
      setState("ready");
    });

    return () => {
      cancelled = true;
    };
  }, [category, isValid]);

  // Unknown category (someone typed /shoes2) → friendly error
  if (!isValid) {
    return (
      <div className="catalogue">
        <div className="container">
          <div className="admin-empty">
            <p>{t.catalogue.error}</p>
            <a className="btn btn--outline" href="/">
              {t.catalogue.backToShop}
            </a>
          </div>
        </div>
      </div>
    );
  }

  const categoryName = t.categories[category];

  return (
    <div className="catalogue">
      <div className="container">
        <div className="catalogue__head">
          <span className="eyebrow">{t.catalogue.eyebrow}</span>
          <h1 className="section-head__title">{categoryName}</h1>
        </div>

        {state === "loading" && <p className="admin-empty">{t.catalogue.loading}</p>}

        {state === "ready" && products.length === 0 && (
          <p className="admin-empty">{t.catalogue.empty}</p>
        )}

        {products.length > 0 && (
          <div className="catalogue__grid" role="list" aria-label={categoryName}>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => setSelected(product)}
              />
            ))}
          </div>
        )}
      </div>

      {/* enlarged view with the WhatsApp order button */}
      {selected && (
        <ProductDialog product={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
