import "server-only";
import { db } from "@/lib/db";
import type { Coupon } from "@/lib/types";
import { rupees } from "@/lib/pricing";

const todayIST = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);

/** Is this code usable on a cart worth `amount`? The server decides; the browser only displays. */
export async function checkCoupon(code: string, amount: number, phone?: string): Promise<{ coupon: Coupon } | { error: string }> {
  const coupon = await db.getCoupon(code.trim().toUpperCase()).catch(() => null);
  if (!coupon || !coupon.active) return { error: "That code isn't valid." };
  if (coupon.expiresOn && coupon.expiresOn < todayIST()) return { error: "That code has expired." };
  if (amount < coupon.minOrder) return { error: `Add ${rupees(coupon.minOrder - amount)} more to use ${coupon.code}.` };
  if (coupon.maxUses || (coupon.oncePerPhone && phone)) {
    const uses = await db.couponUses(coupon.code);
    if (coupon.maxUses && uses.length >= coupon.maxUses) return { error: "That code has been fully used." };
    if (coupon.oncePerPhone && phone && uses.includes(phone)) return { error: "You've already used this code." };
  }
  return { coupon };
}

export function couponLabel(c: Coupon) {
  const off = c.kind === "percent" ? `${c.value}% off${c.maxDiscount ? ` (up to ${rupees(c.maxDiscount)})` : ""}` : c.kind === "flat" ? `${rupees(c.value)} off` : "Free shipping";
  return c.minOrder ? `${off} on ${rupees(c.minOrder)}+` : off;
}
