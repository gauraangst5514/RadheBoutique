import "server-only";
import { db } from "@/lib/db";
import { displayCode, rupees } from "@/lib/pricing";
import { store } from "@/config/store";
import type { Order } from "@/lib/types";

/**
 * New-order alerts on Telegram. Set TELEGRAM_BOT_TOKEN (from @BotFather) and TELEGRAM_CHAT_IDS
 * (comma-separated, one per family member) in Vercel. With either missing, alerts are simply off.
 */
export const telegramReady = () => !!(process.env.TELEGRAM_BOT_TOKEN && chatIds().length);
const chatIds = () => (process.env.TELEGRAM_CHAT_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function telegram(method: string, body: Record<string, unknown>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  const d = await r.json().catch(() => ({}));
  if (!d.ok) throw new Error(d.description ?? `Telegram ${r.status}`);
  return d.result;
}

const heading: Partial<Record<Order["status"], string>> = {
  whatsapp_pending: "🛍️ New WhatsApp order: confirm it in chat",
  paid: "💸 Paid online: pack it",
  needs_attention: "⚠️ Paid, but stock ran out: call the customer",
};

/** Send one alert per chat. Never throws: an alert failing must not break the order. */
export async function notifyOrder(o: Order, gift?: string | null) {
  if (!telegramReady()) return;
  try {
    if (gift === undefined && o.coupon) {
      const c = await db.getCoupon(o.coupon).catch(() => null);
      gift = c?.kind === "gift" ? c.gift || "Free gift" : null;
    }
    const site = (process.env.NEXT_PUBLIC_SITE_URL || store.siteUrl).replace(/\/+$/, "");
    const text = [
      `<b>${esc(heading[o.status] ?? "🛍️ New order")}</b>`,
      `<b>${esc(o.number)}</b> · ${rupees(o.total)}`,
      "",
      ...o.items.map((i) => `• ${i.qty} × ${esc(i.name)} (${esc(i.variantName)})`),
      ...(gift ? [`🎁 1 × ${esc(gift)} (free gift, pack it too)`] : []),
      ...(o.coupon ? [`Code: ${esc(displayCode(o.coupon))}`] : []),
      "",
      `👤 ${esc(o.customer.name)} · ${esc(o.customer.phone)}`,
      `📍 ${esc(o.customer.city)}, ${esc(o.customer.state)} ${esc(o.customer.pincode)}`,
      ...(o.note ? ["", `⚠️ ${esc(o.note)}`] : []),
    ].join("\n");
    const reply_markup = {
      inline_keyboard: [[
        { text: "Open in Admin", url: `${site}/admin#orders` },
        { text: "WhatsApp customer", url: `https://wa.me/91${o.customer.phone}` },
      ]],
    };
    const res = await Promise.allSettled(chatIds().map((chat_id) => telegram("sendMessage", { chat_id, text, parse_mode: "HTML", reply_markup, disable_web_page_preview: true })));
    for (const r of res) if (r.status === "rejected") console.error("telegram alert", r.reason);
  } catch (e) {
    console.error("telegram alert", e);
  }
}
