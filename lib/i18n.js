"use client";

// ==========================================================================
// Language system (i18n) — English / Bahasa Melayu toggle.
// --------------------------------------------------------------------------
// HOW IT WORKS (for teammates):
//   1. app/layout.js wraps the whole site in <LanguageProvider>.
//   2. Any component that needs text calls `useLanguage()` (see below),
//      and reads strings from `t.header.whatsapp` etc.
//   3. The EN/BM toggle in the Header calls `setLanguage("bm")`.
//   4. The chosen language is saved in the browser's localStorage, so the
//      visitor sees the same language the next time they visit.
//
// WHY NOT a library like next-intl? This is ~60 readable lines and does
// everything we need. Fewer dependencies = easier for beginners.
// ==========================================================================

import { createContext, useContext, useEffect, useState } from "react";
import en from "./i18n/en";
import bm from "./i18n/bm";

// The two languages we support. Add more here + a new file in lib/i18n/.
const dictionaries = {
  en,
  bm,
};

// Where the visitor's language choice is remembered in the browser
const STORAGE_KEY = "beauteeq-language";

// Default: English (most Malaysian e-commerce sites start in English)
const DEFAULT_LANGUAGE = "en";

// -- React context boilerplate (this is how components share the language) --
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  // Start with the default language on the server and the first client
  // render, then switch if the visitor saved a different choice earlier.
  const [language, setLanguageState] = useState(DEFAULT_LANGUAGE);

  useEffect(() => {
    // Runs once, in the browser only.
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && dictionaries[saved]) {
        setLanguageState(saved);
      }
    } catch {
      // Some browsers block localStorage (private mode). Site still works,
      // we just can't remember the choice — safe to ignore.
    }
  }, []);

  // Change language AND remember it for next time.
  const setLanguage = (lang) => {
    if (!dictionaries[lang]) return; // ignore unknown languages
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore — see comment above
    }
  };

  // The active dictionary (en or bm) + the two-letter code.
  const value = {
    language,
    setLanguage,
    t: dictionaries[language],
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

// Components call this to get the current language:
//   const { t, language, setLanguage } = useLanguage();
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside <LanguageProvider>");
  }
  return context;
}

// ---------------------------------------------------------------------------
// Tiny template helper: replaces {placeholders} in a translation string.
// Example:  format(t.promotions.endsAt, { date: "30 Nov" })
//   ->      "Valid until 30 Nov"
// Product names / prices are inserted this way, since they are not
// translated.
// ---------------------------------------------------------------------------
export function format(template, params = {}) {
  if (!template) return "";
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    params[key] !== undefined ? String(params[key]) : match
  );
}
