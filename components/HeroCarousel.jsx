"use client";

// ==========================================================================
// Hero carousel - the full-width sliding banner at the top.
// --------------------------------------------------------------------------
// FEATURES (all hand-written, no library - so teammates can read it):
//   * Auto-slides to the right every 5 seconds
//   * Dots + arrows (arrows only on wider screens)
//   * Swipe left/right on touch screens
//   * Pauses when the mouse hovers it OR the finger is held on it
//   * Keyboard: left/right arrows work when the carousel is focused
//   * Respects prefers-reduced-motion (no auto-advance for those users)
//
// HOW THE SLIDING WORKS: all slides sit side by side in a flex row
// (.hero__track). To show slide 2 we translate the whole row by
// -200%. That's it - no clever code, just one transform.
// ==========================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/lib/i18n";
import { format } from "@/lib/i18n";
import { heroSlides } from "@/data/heroSlides";

const AUTO_SLIDE_MS = 5000; // how long each slide stays on screen
const SWIPE_THRESHOLD_PX = 40; // finger must move this far to count as a swipe

// Convert admin-uploaded banners (from the database) into the slide shape
// the carousel renders: photo + tap-link, no text overlay. Screen-reader
// text comes from the banner row itself.
function bannersToSlides(banners) {
  return banners.map((b) => ({
    id: `banner-${b.id}`,
    image: b.image_url,
    href: b.link_url || "/",
    alt: { en: b.alt_en || "Banner", bm: b.alt_bm || "Banner" },
    focus: "center",
    isBanner: true, // photo-only slide: no text, whole banner is the link
  }));
}

export default function HeroCarousel({ banners = [] }) {
  const { t, language } = useLanguage();

  // The default "Shop now" slide (heroSlides[0]) is ALWAYS first; staff
  // banners from /admin follow it in their chosen order. With no banners
  // yet, all the static slides show - the site never looks empty.
  const slides =
    banners.length > 0 ? [heroSlides[0], ...bannersToSlides(banners)] : heroSlides;

  // Which slide is currently shown (0 = first)
  const [current, setCurrent] = useState(0);
  const total = slides.length;

  // True while the user is hovering / touching → auto-slide pauses
  const [paused, setPaused] = useState(false);

  // We also pause for visitors who prefer reduced motion (checked once).
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
  }, []);

  // --- moving between slides ------------------------------------------------

  const goTo = useCallback(
    (index) => {
      // (index + total) % total wraps around: -1 becomes the last slide
      setCurrent(((index % total) + total) % total);
    },
    [total]
  );

  // Auto-slide: every 5 seconds move one to the right, unless paused.
  useEffect(() => {
    if (paused || reducedMotion || total < 2) return; // nothing to do
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % total);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(timer); // clean up on every re-run
  }, [paused, reducedMotion, total]);

  // --- keyboard support -------------------------------------------------------

  // When the carousel itself has focus (Tab to it), the arrow keys work.
  function onKeyDown(e) {
    if (e.key === "ArrowRight") goTo(current + 1);
    if (e.key === "ArrowLeft") goTo(current - 1);
  }

  // --- swipe support -----------------------------------------------------------

  // Where the finger started touching, so we can measure the swipe.
  const touchStartX = useRef(null);

  function onTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true); // holding a finger on the banner pauses it
  }

  function onTouchMove(e) {
    // Finger moving across the banner → still "touching", still paused
    if (touchStartX.current !== null) setPaused(true);
  }

  function onTouchEnd(e) {
    if (touchStartX.current !== null) {
      const deltaX = e.changedTouches[0].clientX - touchStartX.current;
      if (deltaX < -SWIPE_THRESHOLD_PX) goTo(current + 1); // swiped left → next
      if (deltaX > SWIPE_THRESHOLD_PX) goTo(current - 1); // swiped right → prev
    }
    touchStartX.current = null;
    setPaused(false); // finger lifted → resume auto-slide
  }

  // If there is only one slide, none of the controls make sense.
  const showControls = total > 1;

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label={format(t.hero.slideOf, { n: current + 1, total })}
      onMouseEnter={() => setPaused(true)} // hover pauses auto-slide
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onKeyDown={onKeyDown}
      tabIndex={0} // so it can receive keyboard focus for arrow keys
    >
      <div
        className="hero__track"
        // The whole row slides left by (current × 100)% to show a slide
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide, index) => {
          // Static slides carry text from the translation dictionary
          // (data/heroSlides.js + t.hero.slides); admin banners are
          // photo-only - the whole banner links where staff chose.
          const text = slide.isBanner ? null : t.hero.slides[slide.textKey];
          const isActive = index === current;

          // The slide content changes shape between the two kinds, so the
          // inner layout is built separately.
          const inner = slide.isBanner ? (
            // Photo-only banner: a full-size link over the photo
            <a className="hero__banner-link" href={slide.href} aria-label={slide.alt[language]} />
          ) : (
            <>
              <div className="hero__scrim" aria-hidden="true" />
              <div className="container">
                <div className="hero__content">
                  <span className="hero__eyebrow">{text.eyebrow}</span>
                  <h2 className="hero__title">{text.title}</h2>
                  <p className="hero__text">{text.text}</p>
                  <a className="btn btn--primary" href={text.buttonHref}>
                    {text.button}
                  </a>
                </div>
              </div>
            </>
          );

          return (
            <div
              key={slide.id}
              className="hero__slide"
              // Only the visible slide is exposed to screen readers
              aria-hidden={!isActive}
              role="group"
            >
              <Image
                className="hero__image"
                src={slide.image}
                alt={slide.alt[language]}
                fill
                priority={index === 0} // the first slide must load instantly
                sizes="100vw"
                style={{ objectPosition: slide.focus }}
                unoptimized={slide.image.startsWith("http")} // storage-uploaded banners
              />
              {inner}
            </div>
          );
        })}
      </div>

      {showControls && (
        <>
          {/* Arrows (visible on ≥768px screens; swipe is used on phones) */}
          <button
            type="button"
            className="hero__arrow hero__arrow--prev"
            aria-label={t.hero.prevSlide}
            onClick={() => goTo(current - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="hero__arrow hero__arrow--next"
            aria-label={t.hero.nextSlide}
            onClick={() => goTo(current + 1)}
          >
            ›
          </button>

          {/* Dots - one per slide, the active one is filled in */}
          <div className="hero__dots">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`hero__dot ${index === current ? "hero__dot--active" : ""}`}
                aria-label={format(t.hero.goToSlide, { n: index + 1 })}
                aria-current={index === current ? "true" : undefined}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
