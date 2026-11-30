"use client";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export function CartSuggestions({ ids }: { ids: string[] }) {
  const key = [...new Set(ids)].sort().join(",");
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    let live = true;
    fetch(`/api/suggest?ids=${encodeURIComponent(key)}`)
      .then((r) => r.json())
      .then((d) => live && setProducts(d.products ?? []))
      .catch(() => {});
    return () => void (live = false);
  }, [key]);
  if (!products.length) return null;
  return (
    <section className="no-reveal md:col-span-2">
      <h2 className="font-display m-0 mb-4 text-[30px] leading-none md:text-[40px]">GOES WELL WITH</h2>
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
