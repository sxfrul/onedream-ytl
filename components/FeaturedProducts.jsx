"use client";

// ==========================================================================
// Featured products — the "Best Sellers" row on the landing page.
// --------------------------------------------------------------------------
// The products now come LIVE from the database via getBestSellers(), so
// staff marking a product "Best Seller" in /admin changes this section.
// While the database is not configured (or if it hiccups), the sample
// products from data/featuredProducts.js are shown instead, with a small
// note — the page never looks broken.
// ==========================================================================

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { getBestSellers } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import ProductDialog from "@/components/ProductDialog";

export default function FeaturedProducts() {
  const { t } = useLanguage();

  const [products, setProducts] = useState([]);
  const [state, setState] = useState("loading"); // loading | ready
  const [isFallback, setIsFallback] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getBestSellers().then(({ products: list, isFallback: fallback }) => {
      if (cancelled) return;
      setProducts(list);
      setIsFallback(fallback);
      setState("ready");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="featured" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{t.featured.eyebrow}</span>
          <h2 className="section-head__title">{t.featured.title}</h2>
        </div>

        {state === "loading" && (
          <p className="admin-empty">{t.catalogue.loading}</p>
        )}

        {state === "ready" && products.length === 0 && (
          <p className="admin-empty">{t.catalogue.empty}</p>
        )}

        {products.length > 0 && (
          <div
            className="products-scroller"
            role="list"
            aria-label={t.featured.title}
          >
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => setSelected(product)}
              />
            ))}
          </div>
        )}

        {/* Only show this note while running on sample data */}
        {isFallback && state === "ready" && (
          <p className="featured__sample-note">{t.featured.sampleNote}</p>
        )}
      </div>

      {selected && (
        <ProductDialog product={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
