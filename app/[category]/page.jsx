"use client";

// ==========================================================================
// Catalogue page - /makeup, /skincare, /fragrance, /shoes, /bags.
// One dynamic route renders ALL five categories from this single file:
// the category comes from the URL ([category]).
//
// Layout inspired by muji.com.my category pages:
//   breadcrumb → big title + item count → filter sidebar + sort bar → grid.
// It loads products live from the database (lib/products.js), so anything
// the staff saves in /admin appears here immediately after refresh.
// If the database isn't configured yet, sample products are shown.
// =========================================================================/

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useLanguage, format } from "@/lib/i18n";
import { CATEGORY_IDS, getProductsByCategory, salePrice } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import Pagination, { usePagination } from "@/components/Pagination";

const SORTS = ["newest", "priceLow", "priceHigh", "nameAZ"];

export default function CataloguePage() {
  const params = useParams();
  const { t } = useLanguage();

  const category = params.category; // e.g. "makeup"
  const isValid = CATEGORY_IDS.includes(category);

  const [products, setProducts] = useState([]);
  const [state, setState] = useState(isValid ? "loading" : "error");

  // Filter + sort state. Filters only take effect when "Apply Filter"
  // is pressed (like MUJI's panel), so shoppers can experiment freely.
  const [brandDraft, setBrandDraft] = useState("all");
  const [minDraft, setMinDraft] = useState("");
  const [maxDraft, setMaxDraft] = useState("");
  const [inStockDraft, setInStockDraft] = useState(false);
  const [applied, setApplied] = useState(null); // { brand, min, max, inStock }
  const [sort, setSort] = useState("newest");
  const [filtersOpen, setFiltersOpen] = useState(false); // mobile drawer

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

  // Distinct brands in this category, most products first.
  const brands = useMemo(() => {
    const counts = new Map();
    for (const p of products) {
      const brand = p.brand || "";
      counts.set(brand, (counts.get(brand) || 0) + 1);
    }
    return [...counts.entries()]
      .filter(([brand]) => brand)
      .sort((a, b) => b[1] - a[1])
      .map(([brand]) => brand);
  }, [products]);

  // The filtered + sorted list shown in the grid.
  const visible = useMemo(() => {
    let list = [...products];
    if (applied) {
      if (applied.brand !== "all") {
        list = list.filter((p) => (p.brand || "") === applied.brand);
      }
      if (applied.min !== null && applied.min !== "") {
        list = list.filter((p) => salePrice(p.price, p.discount_percent) >= Number(applied.min));
      }
      if (applied.max !== null && applied.max !== "") {
        list = list.filter((p) => salePrice(p.price, p.discount_percent) <= Number(applied.max));
      }
      if (applied.inStock) list = list.filter((p) => p.stock_qty > 0);
    }
    switch (sort) {
      case "priceLow":
        list.sort((a, b) => salePrice(a.price, a.discount_percent) - salePrice(b.price, b.discount_percent));
        break;
      case "priceHigh":
        list.sort((a, b) => salePrice(b.price, b.discount_percent) - salePrice(a.price, a.discount_percent));
        break;
      case "nameAZ":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break; // "newest" keeps the order from lib/products.js
    }
    return list;
  }, [products, applied, sort]);

  // 12 products per page; any filter/sort change goes back to page 1.
  const gridRef = useRef(null);
  const pager = usePagination(visible, { resetKey: `${category}|${sort}|${JSON.stringify(applied)}` });

  // Cheapest and priciest effective price in this category - the range
  // slider's limits. Rounded to whole ringgit for friendlier thumbs.
  const priceBounds = useMemo(() => {
    const prices = products.map((p) => salePrice(p.price, p.discount_percent));
    const low = Math.floor(Math.min(...prices, 0));
    const high = Math.ceil(Math.max(...prices, 0));
    return { low, high: Math.max(high, low + 1) };
  }, [products]);

  // Slider thumbs lag one keystroke behind the text fields so typing
  // partial values (e.g. "3" on the way to "39") doesn't clamp the input.
  const sliderMin = minDraft === "" ? priceBounds.low : Math.min(Number(minDraft) || priceBounds.low, priceBounds.high);
  const sliderMax = maxDraft === "" ? priceBounds.high : Math.min(Number(maxDraft) || priceBounds.high, priceBounds.high);

  const onSliderMin = (value) => {
    setMinDraft(String(Math.min(Number(value), sliderMax - 1)));
  };

  const onSliderMax = (value) => {
    setMaxDraft(String(Math.max(Number(value), sliderMin + 1)));
  };

  const applyFilters = () => {
    setApplied({
      brand: brandDraft,
      min: minDraft.trim() === "" ? null : minDraft,
      max: maxDraft.trim() === "" ? null : maxDraft,
      inStock: inStockDraft,
    });
    setFiltersOpen(false);
  };

  const resetFilters = () => {
    setBrandDraft("all");
    setMinDraft("");
    setMaxDraft("");
    setInStockDraft(false);
    setApplied(null);
  };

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

  const filterPanel = (
    <div className="catfilters" aria-label={t.catalogue.filtersHeading}>
      <div className="catfilters__head">
        <span className="catfilters__title">{t.catalogue.filtersHeading}</span>
        <button type="button" className="catfilters__textbtn" onClick={resetFilters}>
          {t.catalogue.reset}
        </button>
      </div>

      <div className="catfilters__group">
        <span className="catfilters__label">{t.catalogue.brandFilter}</span>
        <select
          className="catfilters__select"
          value={brandDraft}
          onChange={(e) => setBrandDraft(e.target.value)}
        >
          <option value="all">{t.catalogue.allBrands}</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand} ({products.filter((p) => (p.brand || "") === brand).length})
            </option>
          ))}
        </select>
      </div>

      <div className="catfilters__group">
        <span className="catfilters__label">
          {t.catalogue.priceFilter.replace("(RM)", "").trim()}
          <span className="catfilters__label-unit">(RM)</span>
        </span>
        <div className="catfilters__pricerange">
          <input
            className="catfilters__input"
            type="number"
            min="0"
            inputMode="decimal"
            step="0.01"
            aria-label={t.catalogue.priceFrom}
            placeholder={priceBounds.low.toFixed(2)}
            value={minDraft}
            onChange={(e) => setMinDraft(e.target.value)}
          />
          <span className="catfilters__pricerange-dash" aria-hidden="true">
            -
          </span>
          <input
            className="catfilters__input"
            type="number"
            min="0"
            inputMode="decimal"
            step="0.01"
            aria-label={t.catalogue.priceTo}
            placeholder={priceBounds.high.toFixed(2)}
            value={maxDraft}
            onChange={(e) => setMaxDraft(e.target.value)}
          />
        </div>

        {/* Dual-thumb range slider - dragging updates the fields above */}
        <div className="catfilters__slider">
          <div className="catfilters__slider-rail" aria-hidden="true" />
          <div className="catfilters__slider-fill" style={{ left: `${((sliderMin - priceBounds.low) / (priceBounds.high - priceBounds.low)) * 100}%`, right: `${100 - ((sliderMax - priceBounds.low) / (priceBounds.high - priceBounds.low)) * 100}%` }} />
          <input
            type="range"
            className="catfilters__slider-track"
            min={priceBounds.low}
            max={priceBounds.high}
            step="1"
            value={sliderMin}
            aria-label={t.catalogue.priceFrom}
            onChange={(e) => onSliderMin(e.target.value)}
          />
          <input
            type="range"
            className="catfilters__slider-track catfilters__slider-track--max"
            min={priceBounds.low}
            max={priceBounds.high}
            step="1"
            value={sliderMax}
            aria-label={t.catalogue.priceTo}
            onChange={(e) => onSliderMax(e.target.value)}
          />
        </div>
        <div className="catfilters__slider-labels">
          <span>{priceBounds.low.toFixed(2)}</span>
          <span>{priceBounds.high.toFixed(2)}</span>
        </div>
      </div>

      <div className="catfilters__group">
        <span className="catfilters__label">{t.catalogue.availability}</span>
        <label className="catfilters__check">
          <input
            type="checkbox"
            checked={inStockDraft}
            onChange={(e) => setInStockDraft(e.target.checked)}
          />
          {t.catalogue.inStockOnly}
        </label>
      </div>

      <button type="button" className="btn btn--primary catfilters__apply" onClick={applyFilters}>
        {t.catalogue.applyFilter}
      </button>
    </div>
  );

  return (
    <div className="catalogue">
      <div className="container">
        <nav className="catbreadcrumb" aria-label="Breadcrumb">
          <a href="/">{t.catalogue.home}</a>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{categoryName}</span>
        </nav>

        {/* MUJI-style header row: title + count left, sort right */}
        <div className="cathead">
          <h1 className="cat-title">{categoryName}</h1>
          {products.length > 0 && (
            <span className="cat-count">
              {format(t.catalogue.itemsCount, { count: visible.length })}
            </span>
          )}
          {products.length > 0 && (
            <label className="catsort">
              <span>{t.catalogue.sortBy}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS.map((key) => (
                  <option key={key} value={key}>
                    {t.catalogue[`sort${key[0].toUpperCase()}${key.slice(1)}`]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {state === "loading" && <CatalogueSkeleton label={t.catalogue.loading} />}

        {state === "ready" && products.length === 0 && (
          <p className="admin-empty">{t.catalogue.empty}</p>
        )}

        {products.length > 0 && (
          <>
          <div className="catlayout">
            {/* Desktop sidebar - always visible from 48rem up */}
            <aside className="catlayout__side">{filterPanel}</aside>

            <div className="catlayout__main">
              {/* Mobile-only filter toggle; the sidebar is desktop-only */}
              <button
                type="button"
                className="catfilters__toggle"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
              >
                {t.catalogue.filter}
              </button>

              {/* Mobile filter drawer */}
              {filtersOpen && <div className="catlayout__drawer">{filterPanel}</div>}

              {visible.length === 0 ? (
                <div className="admin-empty">
                  <p>{t.catalogue.noResults}</p>
                  <button type="button" className="btn btn--outline" onClick={resetFilters}>
                    {t.catalogue.clearFilters}
                  </button>
                </div>
              ) : (
                <div ref={gridRef} className="catalogue__grid catalogue__grid--muji" role="list" aria-label={categoryName}>
                  {pager.items.map((product) => (
                    <ProductCard key={product.id} product={product} variant="minimal" />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pagination sits OUTSIDE .catlayout on purpose: the sticky filter
              sidebar can only travel within .catlayout, so it stops at the
              last row of products instead of sliding down past them. */}
          {visible.length > 0 && (
            <div className="catlayout__pager">
              <Pagination {...pager} scrollTargetRef={gridRef} />
            </div>
          )}
          </>
        )}
      </div>
    </div>
  );
}

// Loading placeholder in the same layout as the loaded page: filter sidebar
// on the left (desktop) and a grid of product-card shapes, so nothing
// jumps when the products arrive.
function CatalogueSkeleton({ label }) {
  return (
    <div className="catlayout" role="status" aria-busy="true" aria-label={label}>
      <aside className="catlayout__side" aria-hidden="true">
        <span className="skeleton cskel__title" />
        <span className="skeleton cskel__label" />
        <span className="skeleton cskel__field" />
        <span className="skeleton cskel__label" />
        <span className="cskel__row">
          <span className="skeleton cskel__field" />
          <span className="skeleton cskel__field" />
        </span>
        <span className="skeleton cskel__label" />
        <span className="skeleton cskel__line" />
        <span className="skeleton cskel__button" />
      </aside>
      <div className="catlayout__main" aria-hidden="true">
        <div className="catalogue__grid catalogue__grid--muji">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="cskel__card">
              <span className="skeleton cskel__image" />
              <span className="skeleton cskel__brand" />
              <span className="skeleton cskel__name" />
              <span className="skeleton cskel__price" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
