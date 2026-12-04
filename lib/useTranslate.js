"use client";

// ==========================================================================
// useTranslate - a tiny hook shared by the product and promotion forms.
// --------------------------------------------------------------------------
// Gives a form one button's worth of auto-translate:
//   const { translating, translate } = useTranslate(tokenless - uses the
//   admin token from localStorage, same as uploads);
//   await translate(englishText);  // -> returns BM string or null
//
// The actual API call goes to /api/translate (staff-only, server-side
// ILMU key). Errors return null - the form decides how to message staff.
// ==========================================================================

import { useCallback, useState } from "react";

export function useTranslate() {
  const [translating, setTranslating] = useState(false);

  const translate = useCallback(async (text) => {
    const trimmed = String(text || "").trim();
    if (!trimmed) return null;

    // Read the staff token the same way the upload helpers do
    let token = null;
    try {
      token = window.localStorage.getItem("beauteeq-admin-token");
    } catch {
      // localStorage unavailable
    }
    if (!token) return null;

    setTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: trimmed }),
      });

      if (!res.ok) return null;
      const data = await res.json();
      return data.text || null;
    } catch {
      return null;
    } finally {
      setTranslating(false);
    }
  }, []);

  return { translating, translate };
}
