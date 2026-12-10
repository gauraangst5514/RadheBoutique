"use client";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { displayCode } from "@/lib/pricing";

export function CouponBox() {
  const { items, coupon, setCoupon, pendingCode, setPendingCode } = useCart();
  const tried = useRef<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [offers, setOffers] = useState<{ code: string; label: string }[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/coupons").then((r) => r.json()).then((d) => setOffers(d.offers ?? [])).catch(() => {});
  }, []);

  // A scanned voucher waits in the cart until it can be used: it is tried again whenever the cart changes,
  // so a code with a minimum order applies by itself once the cart reaches it.
  const cartKey = items.map((i) => `${i.variantId}:${i.qty}`).join(",");
  useEffect(() => {
    if (!pendingCode || coupon || !items.length || tried.current === cartKey) return;
    tried.current = cartKey;
    setCode(pendingCode);
    apply(pendingCode, true).then((err) => {
      // Keep waiting only when the cart is too small; any other problem (used, expired) stops the retries.
      if (err === null || !/more to use/.test(err)) setPendingCode(null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingCode, coupon, cartKey]);

  /** Returns null when the code was added, otherwise the reason it wasn't. */
  async function apply(value: string, auto = false): Promise<string | null> {
    if (!value.trim()) return "Enter a code.";
    setBusy(true);
    setError(null);
    const r = await fetch("/api/coupons", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: value, lines: items.map((i) => ({ productId: i.productId, variantId: i.variantId, qty: i.qty })) }),
    }).catch(() => null);
    const d = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok || !d?.coupon) {
      const err: string = d?.error ?? "Couldn't check that code.";
      setError(err + (auto && /more to use/.test(err) ? " It will apply by itself." : ""));
      return err;
    }
    setCoupon(d.coupon);
    setCode("");
    return null;
  }

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#E4F2EB] px-3 py-2 text-sm font-bold text-ok">
        <span>{coupon.gift ? `🎁 ${displayCode(coupon.code)}: free ${coupon.gift}` : `Code ${displayCode(coupon.code)} added`}</span>
        <button type="button" onClick={() => setCoupon(null)} className="min-h-9 cursor-pointer border-0 bg-transparent font-bold text-ink underline">Remove</button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {pendingCode && !items.length && (
        <p className="m-0 rounded-xl bg-[#E4F2EB] px-3 py-2 text-sm font-bold text-ok">Voucher {displayCode(pendingCode)} is saved. It applies as soon as you add something.</p>
      )}
      <div className="flex gap-2">
        <input
          aria-label="Coupon or voucher code"
          placeholder="Coupon or voucher code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), apply(code))}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#D9B8C4] bg-white px-3 text-base uppercase"
        />
        <button type="button" disabled={busy} onClick={() => apply(code)} className="min-h-11 cursor-pointer rounded-xl border-0 bg-ink px-4 font-bold text-white">Apply</button>
      </div>
      {offers.map((o) => (
        <button key={o.code} type="button" onClick={() => apply(o.code)} className="cursor-pointer rounded-xl border-2 border-dashed border-pink bg-transparent px-3 py-2 text-left text-sm">
          <strong className="text-pink">{o.code}</strong> · {o.label}. Tap to apply
        </button>
      ))}
      {error && <p role="alert" className="m-0 text-sm font-bold text-bad">{error}</p>}
    </div>
  );
}
