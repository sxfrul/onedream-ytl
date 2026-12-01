"use client";

// ==========================================================================
// Search page — /search?q=lipstick
// --------------------------------------------------------------------------
// HOW IT WORKS (for teammates):
//   * The query lives in the URL (?q=…), so a search can be shared as a
//     link (e.g. sent over WhatsApp). `useSearchParams` reads it; Next.js
//     requires it to sit inside a <Suspense> boundary, so the page is
//     split into this small wrapper + the real component below.
//   * Results update LIVE while typing — but not on every keystroke: a
//     300ms "debounce" waits for a pause first, so we don't hammer the
//     database with a request per letter.
//   * The product cards, WhatsApp dialog and loading/empty states are the
//     same components the catalogue pages use.
// ==========================================================================

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useLanguage, format } from "@/lib/i18n";
import { searchProducts, CATEGORY_IDS } from "@/lib/products";
import { categories } from "@/data/categories";
import ProductCard from "@/components/ProductCard";
import ProductDialog from "@/components/ProductDialog";

// Next.js requires pages using useSearchParams to have a Suspense boundary.
export default function SearchPage() {
  return (
    <Suspense fallback={<div className="catalogue" />}>
      <SearchContent />
    </Suspense>
  );
}

function SearchContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();

  // The query from the URL (first load), then whatever the user types
  const urlQuery = searchParams.get("q") || "";
  const [input, setInput] = useState(urlQuery);
  // The query actually being searched (updates 300ms after typing stops).
  // NOTE: also seeded from the URL — this is what makes shared links like
  // /search?q=lipstick work: the page opens straight into results.
  const [debounced, setDebounced] = useState(urlQuery);

  // If the URL changes externally (back button, shared link opened while
  // the page is already mounted), sync the input + search from it.
  useEffect(() => {
    const q = searchParams.get("q") || "";
    if (q !== debounced) {
      setInput(q);
      setDebounced(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const [products, setProducts] = useState([]);
  const [state, setState] = useState("idle"); // idle | loading | ready
  const [selected, setSelected] = useState(null); // product shown in the dialog

  // Debounce: copy `input` into `debounced` 300ms after the last keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(input), 300);
    return () => clearTimeout(timer); // cancels if another letter arrives
  }, [input]);

  // Run the search whenever the debounced query changes
  useEffect(() => {
    const query = debounced.trim();
    if (!query) {
      setProducts([]);
      setState("idle");
      return;
    }
    let cancelled = false;
    setState("loading");
    searchProducts(query).then(({ products: list }) => {
      if (cancelled) return;
      setProducts(list);
      setState("ready");
    });
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  // Keep the URL in sync (shareable links, back button works)
  useEffect(() => {
    const query = debounced.trim();
    const url = query ? `/search?q=${encodeURIComponent(query)}` : "/search";
    // replace, not push — typing shouldn't spam the browser history
    router.replace(url, { scroll: false });
  }, [debounced, router]);

  // Visible categories for the suggestions row (Shoes is hidden for now)
  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible !== false),
    []
  );

  const query = debounced.trim();

  // "{count} products found" — with proper singular form
  const resultsLabel =
    products.length === 1 ? t.search.resultsCountOne : format(t.search.resultsCount, { count: products.length });

  return (
    <div className="catalogue">
      <div className="container">
        <div className="catalogue__head">
          <span className="eyebrow">{t.search.eyebrow}</span>
          <h1 className="section-head__title">{t.search.title}</h1>
        </div>

        {/* The search input */}
        <form
          className="search-bar"
          role="search"
          onSubmit={(e) => {
            // Enter skips the debounce and searches immediately
            e.preventDefault();
            setDebounced(input);
          }}
        >
          <input
            type="search"
            className="search-bar__input"
            placeholder={t.search.placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label={t.search.placeholder}
            autoFocus
          />
          <button className="btn btn--primary search-bar__button" type="submit">
            {t.header.search}
          </button>
        </form>

        {/* Results */}
        {state === "idle" && (
          <p className="admin-empty">{t.search.startTyping}</p>
        )}

        {state === "loading" && (
          <p className="admin-empty">{t.catalogue.loading}</p>
        )}

        {state === "ready" && products.length === 0 && (
          <div className="admin-empty">
            <p>{format(t.search.noResults, { query })}</p>
            <p className="admin-form__hint">{t.search.noResultsHint}</p>
          </div>
        )}

        {state === "ready" && products.length > 0 && (
          <>
            <p className="search-results-count">{resultsLabel}</p>
            <div className="catalogue__grid" role="list" aria-label={t.search.title}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={() => setSelected(product)}
                />
              ))}
            </div>
          </>
        )}

        {/* Category suggestions (always shown at the bottom of empty states) */}
        {(state === "idle" || (state === "ready" && products.length === 0)) && (
          <div className="search-suggestions">
            <p className="search-suggestions__title">{t.search.tryCategories}</p>
            <div className="search-suggestions__links">
              {visibleCategories.map((cat) => (
                <Link key={cat.id} href={`/${cat.id}`} className="btn btn--outline">
                  {t.categories[cat.nameKey]}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* enlarged view with the WhatsApp order button */}
      {selected && <ProductDialog product={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
