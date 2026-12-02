import type { CategorySlug } from "@/config/store";
import type { Order, Product } from "@/lib/types";

/** Categories that are worn together. */
const PAIRS: Partial<Record<CategorySlug, CategorySlug[]>> = {
  "korean-earrings": ["anti-tarnish", "bracelets", "rings"],
  earrings: ["necklace-sets", "hasli", "kurtis"],
  "necklace-sets": ["earrings", "bracelets"],
  hasli: ["earrings", "kurtis"],
  "anti-tarnish": ["korean-earrings", "bracelets", "rings"],
  bracelets: ["rings", "anti-tarnish", "earrings"],
  rings: ["bracelets", "anti-tarnish"],
  kurtis: ["earrings", "hasli", "necklace-sets"],
  jhumkas: ["necklace-sets", "hasli", "kurtis"],
  studs: ["pendants", "rings", "bracelets"],
  danglers: ["necklace-sets", "pendants", "kurtis"],
  hoops: ["pendants", "bracelets", "rings"],
  pendants: ["studs", "hoops", "rings"],
  anklets: ["bracelets", "rings"],
  "hair-accessories": ["earrings", "studs", "kurtis"],
};

/** "Goes well with": bought together first, then matching category, shared tags and similar price. */
export function goesWith(seeds: Product[], all: Product[], orders: Order[], count = 4): Product[] {
  const mine = new Set(seeds.map((p) => p.id));
  const together = new Map<string, number>();
  for (const o of orders) {
    if (o.status === "cancelled" || !o.items.some((i) => mine.has(i.productId))) continue;
    for (const id of new Set(o.items.map((i) => i.productId))) together.set(id, (together.get(id) ?? 0) + 1);
  }
  const score = (c: Product) =>
    seeds.reduce((sum, s) => {
      let n = 0;
      if (PAIRS[s.category]?.includes(c.category)) n += 4;
      if (s.category === c.category) n += 2;
      n += 2 * c.tags.filter((t) => s.tags.includes(t)).length;
      const shared = c.name.toLowerCase().split(/\W+/).filter((w) => w.length > 3 && w !== "earrings" && s.name.toLowerCase().includes(w));
      n += shared.length;
      if (c.price <= s.price * 1.5 && c.price >= s.price / 1.5) n += 1;
      return sum + n;
    }, 0) /
      Math.max(1, seeds.length) +
    10 * (together.get(c.id) ?? 0) +
    (c.featured ? 0.5 : 0);

  return all
    .filter((c) => c.active && !mine.has(c.id) && c.variants.some((v) => v.stock > 0))
    .map((c) => ({ c, s: score(c) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, count)
    .map((x) => x.c);
}
