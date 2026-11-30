"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { PRICE_BANDS, SORTS, searchProducts } from "@/lib/search";
import { track } from "@/lib/track";
import type { Product } from "@/lib/types";

export function ProductSearch({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const [f, setF] = useState({ q: params.get("q") ?? "", price: params.get("price") ?? "", inStock: params.get("stock") === "1", sort: params.get("sort") ?? "new" });
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const results = searchProducts(products, f);
  const filtered = Boolean(f.q || f.price || f.inStock);

  function change(next: Partial<typeof f>) {
    const v = { ...f, ...next };
    setF(v);
    setTouched(true);
    const p = new URLSearchParams();
    if (v.q) p.set("q", v.q);
    if (v.price) p.set("price", v.price);
    if (v.inStock) p.set("stock", "1");
    if (v.sort !== "new") p.set("sort", v.sort);
    history.replaceState(null, "", p.size ? `?${p}` : location.pathname);
  }

  const wantsFocus = params.get("search") === "1";
  useEffect(() => {
    if (wantsFocus) box.current?.focus();
  }, [wantsFocus]);

  // Record what people look for (once they pause typing), including searches that find nothing.
  const found = results.length;
  useEffect(() => {
    const term = f.q.trim().toLowerCase().replace(/\d{6,}/g, "").slice(0, 40);
    if (!touched || term.length < 3) return;
    const t = setTimeout(() => track("search", { detail: found ? term : `${term} (nothing found)` }), 1200);
    return () => clearTimeout(t);
  }, [f.q, found, touched]);

  const chip = (on: boolean) => `shrink-0 cursor-pointer rounded-full px-3.5 py-2 text-sm font-bold ${on ? "border border-ink bg-ink text-cream" : "border border-[#E5CCD5] bg-paper text-ink"}`;

  return (
    <div className={touched || filtered ? "no-reveal" : ""}>
      <div className="mt-3 flex flex-col gap-2.5">
        <input ref={box} type="search" aria-label="Search products" placeholder="Search: pearl, flower, heart…" value={f.q} onChange={(e) => change({ q: e.target.value })} className="min-h-12 w-full rounded-full border border-[#D9B8C4] bg-white px-5 text-base" />
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
          {PRICE_BANDS.map((b) => (
            <button key={b.id} aria-pressed={f.price === b.id} onClick={() => change({ price: f.price === b.id ? "" : b.id })} className={chip(f.price === b.id)}>{b.label}</button>
          ))}
          <button aria-pressed={f.inStock} onClick={() => change({ inStock: !f.inStock })} className={chip(f.inStock)}>In stock</button>
          <select aria-label="Sort by" value={f.sort} onChange={(e) => change({ sort: e.target.value })} className="min-h-10 shrink-0 rounded-full border border-[#E5CCD5] bg-paper px-3 text-sm font-bold">
            {Object.entries(SORTS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        {filtered && (
          <p role="status" className="m-0 text-sm font-bold">
            {found} result{found === 1 ? "" : "s"} · <button onClick={() => change({ q: "", price: "", inStock: false })} className="cursor-pointer border-0 bg-transparent p-0 font-bold text-pink underline">Clear</button>
          </p>
        )}
      </div>
      {found === 0 ? (
        <p className="mt-8 text-muted">Nothing matches. Try another word or clear the filters.</p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-[22px]">
          {results.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  );
}
