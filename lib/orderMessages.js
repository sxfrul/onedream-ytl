// ==========================================================================
// Order WhatsApp messages - one place that formats every order message.
//
// KEEP IT SIMPLE (staff request): the customer's message carries only
// name + items + total. Payment steps and pickup address are NOT included
// - the shop's WhatsApp Business account handles those automatically
// after the chat starts.
//
// Browsers can't send WhatsApp messages automatically (no free send-API
// for a small shop) - these functions BUILD the text; WhatsApp opens with
// it pre-filled, one tap sends.
// ==========================================================================

// Plain line break - WhatsApp renders \n inside the encoded text.
const NL = "\n";

// One line per item: "2 x Velvet Lipstick - RM63.84"
// Guarded with Number() so a missing/odd value shows 0.00, never "undefined".
function itemLine(item) {
  const qty = Number(item?.qty) || 0;
  const price = Number(item?.price) || 0;
  const name = item?.name ?? "-";
  return `${qty} x ${name} - RM${(price * qty).toFixed(2)}`;
}

function totalLine(total) {
  return `JUMLAH: RM${(Number(total) || 0).toFixed(2)}`;
}

// The customer's name may arrive under either field name depending on the
// caller (fresh cart info vs a database row) - accept both.
function customerName(order) {
  return order?.customer_name ?? order?.name ?? "-";
}

/**
 * The message the CUSTOMER receives when staff confirms their order.
 * Short: name, items, total - payment/pickup handled by the shop's
 * WhatsApp Business auto-responses.
 */
export function customerConfirmMessage(order) {
  const lines = [];
  lines.push(`Hi ${customerName(order)}!`);
  lines.push(`Tempahan Beauteeq by Sarah anda sudah disahkan.`);
  lines.push("");
  lines.push(`Tempahan #${order?.id ?? "-"}`);
  for (const item of order?.items || []) {
    lines.push(`- ${itemLine(item)}`);
  }
  lines.push(totalLine(order?.total));
  return lines.join(NL);
}

/**
 * Delivery lines shared by both messages: the method + fee (if any) +
 * address (if delivered). Returns an array of 0-3 lines.
 */
function deliveryLines(order) {
  const lines = [];
  const f = order?.fulfilment;
  // Delivered orders (anything other than pickup/no value)
  if (f && f !== "pickup" && f !== "at_pickup" && f !== "whatsapp") {
    const labels = {
      sriAman: "HANTAR DALAM SRI AMAN",
      sarawak: "POS DALAM SARAWAK",
      peninsular: "POS SEMENANJUNG/SABAH",
    };
    lines.push(labels[f] || f.toUpperCase());
    if (Number(order?.shipping_fee) > 0) {
      lines.push(`Yuran penghantaran: RM${Number(order.shipping_fee).toFixed(2)}`);
    }
    if (order?.address) {
      lines.push(`Alamat: ${order.address}`);
    }
  } else if (f === "whatsapp") {
    lines.push(`POS DIATUR MELALUI WHATSAPP (tambah yuran pos)`);
  }
  return lines;
}

/**
 * The message to the SHOP (staff) - a compact summary of a new order,
 * pre-filled from the customer's confirmation screen.
 */
export function shopNewOrderMessage(order) {
  const lines = [];
  lines.push(`TEMPAHAN BAHARU #${order?.id ?? "-"}`);
  lines.push(`Nama: ${customerName(order)}`);
  lines.push("");
  for (const item of order?.items || []) {
    lines.push(`- ${itemLine(item)}`);
  }
  lines.push(totalLine(order?.total));
  const d = deliveryLines(order);
  if (d.length > 0) {
    lines.push("");
    lines.push(...d);
  }
  return lines.join(NL);
}

/**
 * Short status messages (completed / cancelled) - the customer already
 * knows the details, so these stay brief.
 */
export function customerCompletedMessage(order) {
  return [
    `Terima kasih ${customerName(order)}!`,
    `Tempahan #${order?.id ?? "-"} anda sudah selesai.`,
    `Selamat menikmati, dan singgah lagi ye!`,
  ].join(NL);
}

export function customerCancelledMessage(order) {
  return [
    `Hi ${customerName(order)}, maaf.`,
    `Tempahan #${order?.id ?? "-"} terpaksa dibatalkan kerana beberapa item tidak lagi tersedia.`,
    `Amaun bayaran (jika sudah dibayar) akan dipulangkan.`,
    `Boleh pilih item lain di laman web kami ya. Terima kasih atas sokongan!`,
  ].join(NL);
}
