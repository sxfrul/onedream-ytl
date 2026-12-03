// ==========================================================================
// TRY-ON SHADES - the lipstick colours visitors can try on the /tryon page.
// --------------------------------------------------------------------------
// Each shade: an id, a display name (same in both languages - colour names
// are treated like product names), and a hex colour.
//
// STAFF NOTE: to add a shade, copy one block and change the values. The
// swatches, WhatsApp message and try-on preview all read from here.
// Later these can come from real lipstick products in the database
// (a "shade" field on products) without changing the try-on page.
// ==========================================================================

export const tryonShades = [
  { id: "rosewood",  name: "Rosewood",     hex: "#A64D59" },
  { id: "coral",     name: "Coral Rose",   hex: "#E4703A" },
  { id: "red",       name: "Classic Red",  hex: "#B31942" },
  { id: "nude",      name: "Soft Nude",    hex: "#C08D7B" },
  { id: "berry",     name: "Berry",        hex: "#8E3B62" },
  { id: "plum",      name: "Plum",         hex: "#6D2E46" },
  { id: "pink",      name: "Baby Pink",    hex: "#E8999C" },
  { id: "brown",     name: "Warm Brown",   hex: "#7A4B38" },
];
