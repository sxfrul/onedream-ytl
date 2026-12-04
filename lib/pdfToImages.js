"use client";

// ==========================================================================
// pdfToImages - turn each page of a PDF into a JPEG, in the browser.
// --------------------------------------------------------------------------
// Used by the admin flyer upload: staff pick a PDF, we render every page
// with pdf.js and upload the images, so the homepage can show the flyer as
// plain pictures (phones can't display PDFs inline reliably, and customers
// don't need to download a PDF viewer). pdf.js is loaded only when staff
// actually upload - it never reaches the customer-facing pages.
// ==========================================================================

export const FLYER_MAX_PAGES = 20;
export const FLYER_MAX_BYTES = 20 * 1024 * 1024; // 20 MB

let pdfjsPromise = null;
function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist/build/pdf").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.js", import.meta.url).toString();
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

/**
 * @returns {Promise<Blob[]>} one JPEG per page, in order.
 * Throws Error("too-many-pages" | "password" | "unreadable").
 * `onPage(done, total)` reports progress.
 */
export async function pdfToImages(file, { width = 1600, quality = 0.85, onPage } = {}) {
  const pdfjs = await loadPdfjs();
  let doc;
  try {
    doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  } catch (err) {
    throw new Error(err?.name === "PasswordException" ? "password" : "unreadable");
  }
  if (doc.numPages > FLYER_MAX_PAGES) throw new Error("too-many-pages");

  const blobs = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    // Render ~1600px wide (sharp on phones and desktops), capped for huge pages.
    const viewport = page.getViewport({ scale: Math.min(width / base.width, 3) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; // PDFs with transparent backgrounds -> white, not black
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    blobs.push(await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality)));
    page.cleanup();
    onPage?.(n, doc.numPages);
  }
  await doc.destroy();
  return blobs;
}
