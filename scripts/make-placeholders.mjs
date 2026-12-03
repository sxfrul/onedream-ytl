// ==========================================================================
// Placeholder image generator - run once, or again after deleting images.
//   node scripts/make-placeholders.mjs
// Creates soft-toned PNG files (Blush & Cocoa shades) so the site looks
// finished before Sarah's real photos are dropped in. Real photos should
// REPLACE these files using the same filenames (see public/images/README.md).
// No dependencies - uses only Node's built-in zlib.
// ==========================================================================

import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

// size in pixels + two colours for a gentle vertical gradient
const images = [
  // Hero slides (wide, landscape)
  { path: "public/images/hero/slide-1.jpg", w: 1600, h: 900, from: [192, 138, 135], to: [61, 43, 36] },
  { path: "public/images/hero/slide-2.jpg", w: 1600, h: 900, from: [217, 185, 155], to: [183, 110, 121] },
  { path: "public/images/hero/slide-3.jpg", w: 1600, h: 900, from: [232, 213, 208], to: [150, 96, 98] },

  // Category tiles (roughly square-ish, makeup is wide)
  { path: "public/images/categories/makeup.jpg", w: 1200, h: 700, from: [217, 185, 155], to: [183, 110, 121] },
  { path: "public/images/categories/skincare.jpg", w: 800, h: 800, from: [232, 213, 208], to: [192, 138, 135] },
  { path: "public/images/categories/fragrance.jpg", w: 800, h: 800, from: [243, 234, 226], to: [192, 138, 135] },
  { path: "public/images/categories/shoes.jpg", w: 800, h: 800, from: [217, 185, 155], to: [61, 43, 36] },
  { path: "public/images/categories/bags.jpg", w: 800, h: 800, from: [183, 110, 121], to: [61, 43, 36] },

  // Promotions
  { path: "public/images/promotions/glow-bundle.jpg", w: 1200, h: 750, from: [232, 213, 208], to: [150, 96, 98] },
  { path: "public/images/promotions/lipstick-sale.jpg", w: 1200, h: 750, from: [192, 138, 135], to: [61, 43, 36] },
  { path: "public/images/promotions/bag-month.jpg", w: 1200, h: 750, from: [217, 185, 155], to: [150, 96, 98] },

  // Products (square)
  { path: "public/images/products/lipstick-rosewood.jpg", w: 800, h: 800, from: [183, 110, 121], to: [61, 43, 36] },
  { path: "public/images/products/serum-niacinamide.jpg", w: 800, h: 800, from: [232, 213, 208], to: [192, 138, 135] },
  { path: "public/images/products/cushion-foundation.jpg", w: 800, h: 800, from: [243, 234, 226], to: [183, 110, 121] },
  { path: "public/images/products/tote-caramel.jpg", w: 800, h: 800, from: [217, 185, 155], to: [150, 96, 98] },
  { path: "public/images/products/flats-blush.jpg", w: 800, h: 800, from: [232, 213, 208], to: [150, 96, 98] },
  { path: "public/images/products/eyeshadow-palette.jpg", w: 800, h: 800, from: [192, 138, 135], to: [96, 66, 56] },
];

// ---- tiny PNG encoder (truecolour, 8-bit, no interlace) --------------------

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256).map((_, n) => {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      return c;
    });
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function makePng(w, h, from, to) {
  // One pixel row: filter byte 0 + RGB triplets with a vertical gradient
  const row = Buffer.alloc(1 + w * 3);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  for (let y = 0; y < h; y++) {
    const t = h === 1 ? 0 : y / (h - 1); // 0 at top → 1 at bottom
    const r = Math.round(from[0] + (to[0] - from[0]) * t);
    const g = Math.round(from[1] + (to[1] - from[1]) * t);
    const b = Math.round(from[2] + (to[2] - from[2]) * t);
    const start = y * (1 + w * 3) + 1;
    for (let x = 0; x < w; x++) {
      raw[start + x * 3] = r;
      raw[start + x * 3 + 1] = g;
      raw[start + x * 3 + 2] = b;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // colour type: truecolour
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return png;
}

// ---- run --------------------------------------------------------------------

for (const img of images) {
  mkdirSync(img.path.split("/").slice(0, -1).join("/"), { recursive: true });
  writeFileSync(img.path, makePng(img.w, img.h, img.from, img.to));
  console.log(`created ${img.path} (${img.w}x${img.h})`);
}
