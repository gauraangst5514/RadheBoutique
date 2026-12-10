import { bundles, store, type CategorySlug } from "@/config/store";
import type { AppliedCoupon, PaymentMethod } from "@/lib/types";

export interface PricedLine {
  category: CategorySlug;
  unitPrice: number;
  qty: number;
}

export interface Totals {
  subtotal: number;
  discount: number;
  shipping: number;
  codFee: number;
  total: number;
  bundleNotes: string[];
  couponDiscount: number; // included in `discount`
  couponApplied: string | null;
  /** Free gift from a gift voucher, packed with the order at ₹0. */
  gift: string | null;
}

/** Same maths on the client (display) and the server (what we actually charge). */
export function computeTotals(lines: PricedLine[], method: PaymentMethod = "razorpay", coupon?: AppliedCoupon | null): Totals {
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  let discount = 0;
  const bundleNotes: string[] = [];

  for (const b of bundles.filter((x) => x.enabled)) {
    // Expand to single units, most expensive first, so the deal saves the most.
    const units = lines
      .filter((l) => l.category === b.category)
      .flatMap((l) => Array.from({ length: l.qty }, () => l.unitPrice))
      .sort((a, z) => z - a);
    const groups = Math.floor(units.length / b.size);
    let saved = 0;
    for (let g = 0; g < groups; g++) {
      const groupSum = units.slice(g * b.size, g * b.size + b.size).reduce((s, x) => s + x, 0);
      if (groupSum > b.price) saved += groupSum - b.price;
    }
    if (saved > 0) {
      discount += saved;
      bundleNotes.push(`${b.label} ×${groups}`);
    } else if (units.length > 0 && units.length % b.size !== 0) {
      bundleNotes.push(`Add ${b.size - (units.length % b.size)} more for ${b.label}`);
    }
  }

  const afterDeals = subtotal - discount;
  const freeAbove = store.shipping.freeAbove;
  // Free shipping is judged before the coupon, so adding a code can never make the order cost more.
  const shipping = lines.length === 0 ? 0 : freeAbove > 0 && afterDeals >= freeAbove ? 0 : store.shipping.flatFee;
  let couponDiscount = 0;
  const usable = coupon && lines.length > 0 && afterDeals >= coupon.minOrder ? coupon : null;
  if (usable?.kind === "percent") couponDiscount = Math.min(Math.floor((afterDeals * usable.value) / 100), usable.maxDiscount ?? Infinity);
  if (usable?.kind === "flat") couponDiscount = Math.min(usable.value, afterDeals);
  discount += couponDiscount;
  const gift = usable?.kind === "gift" ? usable.gift || "Free gift" : null;
  const codFee = method === "cod" ? store.codFee : 0;
  return { subtotal, discount, shipping, codFee, total: subtotal - discount + shipping + codFee, bundleNotes, couponDiscount, couponApplied: usable?.code ?? null, gift };
}

export function rupees(n: number) {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

/** Voucher codes print as RB-K7M3-9QXA; ordinary offer codes show as typed. */
export function displayCode(code: string) {
  return /^RB[A-Z0-9]{8}$/.test(code) ? `${code.slice(0, 2)}-${code.slice(2, 6)}-${code.slice(6)}` : code;
}
