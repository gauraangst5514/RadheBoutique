"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { displayCode } from "@/lib/pricing";

/** Picks up ?voucher=CODE from a scanned printed voucher, keeps it in the cart and says so once. */
export function VoucherCatcher() {
  const setPendingCode = useCart((s) => s.setPendingCode);
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const raw = url.searchParams.get("voucher");
    if (!raw) return;
    const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 30);
    url.searchParams.delete("voucher");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    if (!code) return;
    setPendingCode(code);
    setShown(code);
    const t = setTimeout(() => setShown(null), 9000);
    return () => clearTimeout(t);
  }, [setPendingCode]);

  if (!shown) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-[460px] items-center gap-3 rounded-2xl bg-maroon p-4 text-[#FFF1E0] shadow-[0_20px_40px_-12px_rgba(42,10,24,.55)]">
      <span className="text-2xl" aria-hidden>🎁</span>
      <span className="flex-1 text-sm leading-snug">
        <strong className="text-gold">Voucher {displayCode(shown)} saved.</strong> Pick anything you like; it applies by itself in your cart.
      </span>
      <Link href="/shop" onClick={() => setShown(null)} className="rounded-full bg-gold px-3.5 py-2 text-sm font-bold text-[#3B0614] no-underline">Shop</Link>
    </div>
  );
}
