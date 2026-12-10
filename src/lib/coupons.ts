import "server-only";
import { db } from "@/lib/db";
import type { Coupon } from "@/lib/types";
import { displayCode, rupees } from "@/lib/pricing";
export { displayCode };

const todayIST = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);

/** Codes are stored as plain letters and digits. "rb-k7m3 9qxa" and "RBK7M39QXA" are the same code. */
export const normalizeCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** Is this code usable on a cart worth `amount`? The server decides; the browser only displays. */
export async function checkCoupon(code: string, amount: number, phone?: string): Promise<{ coupon: Coupon } | { error: string }> {
  const coupon = await db.getCoupon(normalizeCode(code)).catch(() => null);
  if (!coupon || !coupon.active) return { error: "That code isn't valid." };
  if (coupon.expiresOn && coupon.expiresOn < todayIST()) return { error: "That code has expired." };
  if (amount < coupon.minOrder) return { error: `Add ${rupees(coupon.minOrder - amount)} more to use ${displayCode(coupon.code)}.` };
  if (coupon.maxUses || (coupon.oncePerPhone && phone)) {
    const uses = await db.couponUses(coupon.code);
    if (coupon.maxUses && uses.length >= coupon.maxUses) return { error: coupon.batch ? "This voucher has already been used." : "That code has been fully used." };
    if (coupon.oncePerPhone && phone && uses.includes(phone)) return { error: "You've already used this code." };
  }
  return { coupon };
}

export function couponLabel(c: Coupon) {
  const off =
    c.kind === "percent" ? `${c.value}% off${c.maxDiscount ? ` (up to ${rupees(c.maxDiscount)})` : ""}`
    : c.kind === "flat" ? `${rupees(c.value)} off`
    : c.kind === "gift" ? `Free ${c.gift || "gift"}`
    : "Free shipping";
  return c.minOrder ? `${off} on ${rupees(c.minOrder)}+` : off;
}
