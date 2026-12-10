import { categoryName } from "@/config/store";
import type { Product } from "@/lib/types";

export const PRICE_BANDS = [
  { id: "u100", label: "Under ₹100", test: (n: number) => n < 100 },
  { id: "100-299", label: "₹100–₹299", test: (n: number) => n >= 100 && n < 300 },
  { id: "300up", label: "₹300 and above", test: (n: number) => n >= 300 },
] as const;
export const SORTS = { new: "Newest", low: "Price: low to high", high: "Price: high to low" } as const;

/** Every word typed must appear somewhere: name, tags, description, colour/size or category. */
export function searchProducts(products: Product[], f: { q: string; price: string; inStock: boolean; sort: string }) {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));
  const band = PRICE_BANDS.find((b) => b.id === f.price);
  const out = products.filter((p) => {
    const text = [p.name, p.description, ...p.tags, ...p.variants.map((v) => v.name), categoryName(p.category)].join(" ").toLowerCase();
    return words.every((w) => text.includes(w)) && (!band || band.test(p.price)) && (!f.inStock || p.variants.some((v) => v.stock > 0));
  });
  if (f.sort === "low") out.sort((a, b) => a.price - b.price);
  if (f.sort === "high") out.sort((a, b) => b.price - a.price);
  return out;
}
