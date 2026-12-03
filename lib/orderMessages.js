// ==========================================================================
// Order WhatsApp messages - one place that formats every order message,
// so they look clear and consistent in the chat app (line breaks, emoji,
// itemised list, total, payment instructions).
//
// Browsers can't send WhatsApp messages automatically (WhatsApp has no
// free send-API for a small shop) - these functions BUILD the text; the
// customer's or staff's WhatsApp opens with it pre-filled, one tap sends.
// ==========================================================================

import { format } from "@/lib/i18n";

// Line break that survives WhatsApp's URL encoding: %0A
const NL = "\n";

/**
 * The message shown to the CUSTOMER when staff confirms their order.
 * Includes the items, total, payment steps (by payment method) and the
 * pickup address.
 */
export function customerConfirmMessage(order, t) {
  const lines = [];
  lines.push(`Hi ${order.customer_name}! ✨`);
  lines.push(`Tempahan Beauteeq by Sarah anda sudah *disahkan*.`);
  lines.push("");
  lines.push(`🧾 *Tempahan #${order.id}*`);
  for (const item of order.items || []) {
    lines.push(`• ${item.qty} × ${item.name} - RM${(item.price * item.qty).toFixed(2)}`);
  }
  lines.push(`*JUMLAH: RM${Number(order.total).toFixed(2)}*`);
  lines.push("");
  if (order.payment_method === "via_whatsapp") {
    lines.push(`💳 *Bayar melalui WhatsApp:*`);
    lines.push(`Kami akan hantar kod QR di chat ini sebentar lagi. Selepas bayar, teruskan sahaja chat untuk pengesahan.`);
  } else {
    lines.push(`💵 *Bayar di kedai:*`);
    lines.push(`Tunai atau QR di kaunter bila datang ambil.`);
  }
  lines.push("");
  lines.push(`📍 *Ambil di:*`);
  lines.push(`Lot 7-8, Ground Floor, Plaza Simanggang, 95000 Sri Aman`);
  lines.push(`⏰ Isnin-Sabtu 9:30-6:30 | Ahad 9:30-5:00`);
  lines.push("");
  lines.push(`Jumpa nanti! 🌸`);
  return lines.join(NL);
}

/**
 * The message to the SHOP (staff) - a compact summary of a new order,
 * pre-filled from the customer's confirmation screen.
 */
export function shopNewOrderMessage(order, t) {
  const lines = [];
  lines.push(`🔔 *TEMPAHAN BAHARU #${order.id}*`);
  lines.push(`👤 ${order.customer_name} (${order.customer_phone})`);
  lines.push("");
  for (const item of order.items || []) {
    lines.push(`• ${item.qty} × ${item.name} - RM${(item.price * item.qty).toFixed(2)}`);
  }
  lines.push(`*JUMLAH: RM${Number(order.total).toFixed(2)}*`);
  lines.push("");
  lines.push(
    order.payment_method === "via_whatsapp"
      ? `💳 Bayar melalui WhatsApp (hantar QR)`
      : `💵 Bayar di kedai`
  );
  lines.push(`Sila sahkan di halaman admin.`);
  return lines.join(NL);
}

/**
 * Short status messages (completed / cancelled) - the customer already
 * knows the details, so these stay warm and brief.
 */
export function customerCompletedMessage(order) {
  return [
    `Terima kasih ${order.customer_name}! 🎉`,
    `Tempahan #${order.id} anda sudah *selesai*.`,
    `Selamat menikmati, dan singgah lagi ye! 🌸`,
  ].join(NL);
}

export function customerCancelledMessage(order) {
  return [
    `Hi ${order.customer_name}, maaf 🙏`,
    `Tempahan #${order.id} tidak dapat diproses (sesetengah item kehabisan stok).`,
    `Kami akan WhatsApp anda pasal gantian atau bayaran balik.`,
    `Maaf atas kesulitan!`,
  ].join(NL);
}

// Kept for reference: the old translation-based messages were replaced by
// the bilingual-friendly builders above. Malaysian WhatsApp users are used
// to mixed BM/English messages, and staff feedback asked for clear
// formatting over strict translation - so these messages use natural BM.
