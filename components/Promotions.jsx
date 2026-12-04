"use client";

// ==========================================================================
// Promotions - the "This week's promotions" section on the homepage.
// --------------------------------------------------------------------------
// Shows the promotion FLYER staff upload in the admin (a PDF). Its pages
// were turned into images at upload time, so here they're just pictures in
// a swipeable slide viewer - works on every phone, no PDF viewer needed -
// plus a "Download PDF" button for anyone who wants the original.
//
// No flyer uploaded = the section is hidden (nothing stale on the homepage).
// ==========================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage, format } from "@/lib/i18n";
import { getCurrentFlyer } from "@/lib/products";

export default function Promotions() {
  const { t } = useLanguage();
  const [flyer, setFlyer] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready
  const [current, setCurrent] = useState(0);
  const trackRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    getCurrentFlyer()
      .catch(() => null)
      .then((f) => {
        if (cancelled) return;
        setFlyer(f);
        setState("ready");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Native horizontal scroll-snap does the swiping; we just track which
  // page is in view (for the counter/dots) and drive the arrow buttons.
  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCurrent(Math.round(el.scrollLeft / el.clientWidth));
  }, []);

  function goTo(index) {
    const el = trackRef.current;
    if (!el || !flyer) return;
    const i = Math.max(0, Math.min(index, flyer.pages.length - 1));
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  function onKeyDown(e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(current - 1);
    }
  }

  // Nothing uploaded -> no section at all.
  if (state === "ready" && !flyer) return null;

  const total = flyer?.pages.length || 0;

  return (
    <section id="promotions" className="section section--sand">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{t.promotions.eyebrow}</span>
          <h2 className="section-head__title">{t.promotions.title}</h2>
        </div>

        {state === "loading" ? (
          <div className="flyer" aria-busy="true" aria-label={t.catalogue.loading}>
            <span className="skeleton flyer__skeleton" />
          </div>
        ) : (
          <div className="flyer">
            <div className="flyer__viewer">
              <div
                ref={trackRef}
                className="flyer__track"
                onScroll={onScroll}
                onKeyDown={onKeyDown}
                tabIndex={0}
                role="region"
                aria-roledescription="carousel"
                aria-label={t.promotions.title}
              >
                {flyer.pages.map((src, i) => (
                  <div
                    key={src}
                    className="flyer__page"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={format(t.promotions.pageOf, { n: i + 1, total })}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={format(t.promotions.pageAlt, { n: i + 1 })}
                      loading={i === 0 ? "eager" : "lazy"}
                      draggable={false}
                    />
                  </div>
                ))}
              </div>

              {total > 1 && (
                <>
                  <button
                    type="button"
                    className="flyer__arrow flyer__arrow--prev"
                    onClick={() => goTo(current - 1)}
                    disabled={current === 0}
                    aria-label={t.hero.prevSlide}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="flyer__arrow flyer__arrow--next"
                    onClick={() => goTo(current + 1)}
                    disabled={current === total - 1}
                    aria-label={t.hero.nextSlide}
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            <div className="flyer__bar">
              {total > 1 ? (
                <div className="flyer__dots" role="tablist" aria-label={t.promotions.title}>
                  {flyer.pages.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      role="tab"
                      aria-selected={i === current}
                      aria-label={format(t.promotions.pageOf, { n: i + 1, total })}
                      className={`flyer__dot ${i === current ? "flyer__dot--active" : ""}`}
                      onClick={() => goTo(i)}
                    />
                  ))}
                  <span className="flyer__count" aria-live="polite">
                    {current + 1} / {total}
                  </span>
                </div>
              ) : (
                <span />
              )}
              {flyer.pdfUrl && (
                <a className="btn btn--outline flyer__download" href={flyer.pdfUrl} target="_blank" rel="noopener noreferrer">
                  {t.promotions.downloadPdf}
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
