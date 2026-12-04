// ==========================================================================
// /api/translate - auto-translate English text to Bahasa Melayu.
// --------------------------------------------------------------------------
//   POST /api/translate  { text: "..." }  -> { text: "BM translation" }
//
// WHO CAN USE IT: signed-in staff only (same session check as every other
// admin route) - so visitors can't burn the API credits.
//
// HOW: calls the ILMU AI API (OpenAI-compatible) with a prompt tuned to
// this site's BM style - natural Malaysian BM, product/brand names and
// prices kept as-is (the same rules written in lib/i18n/bm.js).
//
// THE KEY: ILMU_API_KEY lives in .env.local (server-side only, git-ignored)
// - it never ships to the browser. Without it, the route returns
// "not-configured" and the forms fall back to typing BM manually.
// ==========================================================================

import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase";

// The prompt that sets the translation style. Kept here (server-side) so
// it can be tuned without touching the forms.
const SYSTEM_PROMPT = [
  "You translate English to Bahasa Melayu for a small Malaysian beauty shop's website.",
  "Style: natural, friendly Malaysian BM - the way a shop assistant talks,",
  "NOT stiff textbook translation. Keep it concise.",
  "RULES:",
  "- Product names, brand names, and prices stay EXACTLY as written",
  "  (e.g. 'Velvet Matte Lipstick', 'RM39.90', 'Beauteeq Pick').",
  "- Keep the same tone and length as the input.",
  "- Beauty terms Malaysians use in English stay in English",
  "  (e.g. matte, dewy, serum, cushion, lipstick, SPF).",
  "- Output ONLY the translation - no explanations, no quotes around it.",
].join(" ");

export async function POST(request) {
  if (!isSupabaseConfigured) {
    return Response.json({ error: "supabase-not-configured" }, { status: 503 });
  }

  const apiKey = process.env.ILMU_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "translate-not-configured" }, { status: 503 });
  }

  // --- staff session check (same pattern as products/orders/banners) ------
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return Response.json({ error: "not-logged-in" }, { status: 401 });

  const { data: userData, error: userError } = await createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ).auth.getUser(token);
  if (userError || !userData?.user) {
    return Response.json({ error: "not-logged-in" }, { status: 401 });
  }

  // --- input ----------------------------------------------------------------
  const body = await request.json().catch(() => null);
  const text = String(body?.text || "").trim();
  if (!text) return Response.json({ error: "missing-text" }, { status: 400 });
  if (text.length > 2000) {
    return Response.json({ error: "text-too-long" }, { status: 400 });
  }

  // --- call the ILMU API ---------------------------------------------------
  try {
    const res = await fetch("https://api.ilmu.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // ilmu-mini: fast + cheap, ideal for short translations
        model: "ilmu-mini-v3.3",
        temperature: 0.3, // low = consistent, faithful translations
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: text },
        ],
      }),
    });

    if (!res.ok) {
      console.error("[beauteeq] translate API failed:", res.status, await res.text().catch(() => ""));
      return Response.json({ error: "translate-failed" }, { status: 502 });
    }

    const data = await res.json();
    const translation = data?.choices?.[0]?.message?.content?.trim();
    if (!translation) {
      return Response.json({ error: "translate-failed" }, { status: 502 });
    }

    return Response.json({ text: translation });
  } catch (err) {
    console.error("[beauteeq] translate request error:", err?.message);
    return Response.json({ error: "translate-failed" }, { status: 502 });
  }
}
