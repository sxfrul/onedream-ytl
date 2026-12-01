"use client";

// ==========================================================================
// /tryon — the virtual lipstick try-on page.
// A thin wrapper: the head + the TryOn component do everything.
// (No useSearchParams here, so no Suspense boundary is needed.)
// ==========================================================================

import { useLanguage } from "@/lib/i18n";
import TryOn from "@/components/TryOn";

export default function TryOnPage() {
  const { t } = useLanguage();

  return (
    <div className="catalogue">
      <div className="container">
        <div className="catalogue__head">
          <span className="eyebrow">{t.tryon.eyebrow}</span>
          <h1 className="section-head__title">{t.tryon.title}</h1>
        </div>
        <TryOn />
      </div>
    </div>
  );
}
