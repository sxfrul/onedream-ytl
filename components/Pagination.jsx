"use client";

// ==========================================================================
// Pagination - shared by the category pages and search results.
//
//   const pager = usePagination(list, { pageSize: 12, resetKey });
//   pager.items          -> just this page's products
//   <Pagination {...pager} scrollTargetRef={gridRef} />
//
// `resetKey` (e.g. the active filters + sort) jumps back to page 1 whenever
// it changes, so a new filter never leaves shoppers on an empty page 7.
// Changing page scrolls the grid back into view.
// ==========================================================================

import { useEffect, useMemo, useState } from "react";
import { useLanguage, format } from "@/lib/i18n";

export const PAGE_SIZE = 12;

export function usePagination(list, { pageSize = PAGE_SIZE, resetKey } = {}) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(list.length / pageSize));

  // Back to page 1 when filters/sort/search change.
  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  // Never point past the last page (e.g. after the list shrinks).
  const current = Math.min(page, pageCount);
  const items = useMemo(
    () => list.slice((current - 1) * pageSize, current * pageSize),
    [list, current, pageSize]
  );

  return {
    items,
    page: current,
    pageCount,
    setPage,
  };
}

// 1 … 4 5 6 … 11  (always first, last, current ±1)
function pageNumbers(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set([1, count, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (page >= count - 2) [count - 3, count - 2, count - 1].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export default function Pagination({ page, pageCount, setPage, scrollTargetRef }) {
  const { t } = useLanguage();
  if (pageCount <= 1) return null;

  function go(next) {
    if (next < 1 || next > pageCount || next === page) return;
    setPage(next);
    const el = scrollTargetRef?.current;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 96; // clear the sticky header
      window.scrollTo({ top, behavior: "smooth" });
    }
  }

  return (
    <nav className="pager" aria-label={t.catalogue.pagination}>
      <ol className="pager__pages">
        <li>
          <button
            type="button"
            className="pager__num pager__arrow"
            onClick={() => go(page - 1)}
            disabled={page === 1}
            aria-label={t.catalogue.prevPage}
          >
            <span aria-hidden="true">‹</span>
          </button>
        </li>
        {pageNumbers(page, pageCount).map((p, i) =>
          p === "…" ? (
            <li key={`gap-${i}`} className="pager__gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p}>
              <button
                type="button"
                className={`pager__num ${p === page ? "pager__num--active" : ""}`}
                onClick={() => go(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={format(t.catalogue.pageN, { n: p })}
              >
                {p}
              </button>
            </li>
          )
        )}
        <li>
          <button
            type="button"
            className="pager__num pager__arrow"
            onClick={() => go(page + 1)}
            disabled={page === pageCount}
            aria-label={t.catalogue.nextPage}
          >
            <span aria-hidden="true">›</span>
          </button>
        </li>
      </ol>
    </nav>
  );
}
