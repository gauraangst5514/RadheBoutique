import type { StoreEvent } from "@/lib/events";
import type { Order, Product } from "@/lib/types";

/** Turns raw events and orders into the numbers on /admin/analytics. Pure functions, no database. */
const SOLD = ["paid", "confirmed", "shipped", "delivered", "cod_confirmed"];
/** Below this many viewers a rate is mostly luck, so no verdict is given. */
export const MIN_VIEWERS = 20;
export const FIELDS = ["name", "phone", "email", "address", "city", "pincode", "state"];

export interface ProductStats {
  id: string;
  name: string;
  slug: string;
  stock: number;
  featured: boolean;
  views: number;
  viewers: number;
  wishlists: number;
  carts: number;
  whatsapp: number;
  tryons: number;
  ordered: number; // pieces in orders that weren't cancelled
  sold: number; // pieces in confirmed / paid orders
  interest: number; // share of viewers who added to cart or tapped WhatsApp
}

export interface Insight {
  tone: "good" | "bad" | "act";
  title: string;
  note: string;
  slug?: string;
}

const group = <T,>(list: T[], key: (x: T) => string) => {
  const m = new Map<string, T[]>();
  for (const x of list) {
    const k = key(x);
    const g = m.get(k);
    if (g) g.push(x);
    else m.set(k, [x]);
  }
  return m;
};
const uniq = (list: StoreEvent[], key: "visitor" | "session") => new Set(list.map((e) => e[key])).size;
const ist = (iso: string) => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10);

function pageName(path: string) {
  if (path === "/") return "Home page";
  if (path.startsWith("/p/")) return "A product page";
  if (path.startsWith("/shop")) return "Shop / category list";
  if (path === "/cart") return "Cart";
  if (path === "/checkout") return "Checkout";
  if (path === "/wishlist") return "Wishlist";
  if (path.startsWith("/try-on")) return "Try-on";
  return "Other pages";
}

const counts = (values: string[]) =>
  [...group(values, (v) => v)].map(([label, v]) => ({ label, value: v.length })).sort((a, b) => b.value - a.value);

export function totals(events: StoreEvent[], orders: Order[]) {
  const of = (t: string) => events.filter((e) => e.type === t);
  const live = orders.filter((o) => o.status !== "cancelled");
  const sold = orders.filter((o) => SOLD.includes(o.status));
  return {
    visitors: uniq(events, "visitor"),
    visits: uniq(events, "session"),
    productViews: of("product_view").length,
    wishlists: of("wishlist_add").length,
    cartAdds: of("cart_add").length,
    whatsappTaps: of("whatsapp_product").length,
    orders: live.length,
    sales: sold.reduce((s, o) => s + o.total, 0),
  };
}

export function analyse(events: StoreEvent[], orders: Order[], products: Product[]) {
  const sorted = [...events].sort((a, b) => a.ts.localeCompare(b.ts));
  const sessions = [...group(sorted, (e) => e.session).values()];

  // Funnel: each step only counts visits that also did the step before.
  const steps: [string, (s: StoreEvent[]) => boolean][] = [
    ["Visited the shop", () => true],
    ["Looked at a product", (s) => s.some((e) => e.type === "product_view")],
    ["Added to cart", (s) => s.some((e) => e.type === "cart_add")],
    ["Opened checkout", (s) => s.some((e) => e.path === "/checkout")],
    ["Sent the order", (s) => s.some((e) => e.type === "order_placed")],
  ];
  let left = sessions;
  const funnel = steps.map(([label, test]) => {
    left = left.filter(test);
    return { label, value: left.length };
  });

  const lost = sessions.filter((s) => !s.some((e) => e.type === "order_placed" || e.type === "whatsapp_product"));
  const exits = counts(
    lost.flatMap((s) => {
      const last = [...s].reverse().find((e) => e.type === "page_view");
      return last ? [pageName(last.path)] : [];
    }),
  );
  const checkoutStops = counts(
    lost
      .filter((s) => s.some((e) => e.path === "/checkout"))
      .map((s) => {
        if (s.some((e) => e.type === "checkout_submit")) return "Pressed order, but it failed";
        const filled = s.filter((e) => e.type === "checkout_field").map((e) => FIELDS.indexOf(e.detail ?? ""));
        const far = Math.max(-1, ...filled);
        return far < 0 ? "Left without typing anything" : `Stopped after “${FIELDS[far]}”`;
      }),
  );

  const byProduct = group(events.filter((e) => e.productId), (e) => e.productId!);
  const pieces = (list: Order[]) => {
    const m = new Map<string, number>();
    for (const o of list) for (const i of o.items) m.set(i.productId, (m.get(i.productId) ?? 0) + i.qty);
    return m;
  };
  const ordered = pieces(orders.filter((o) => o.status !== "cancelled"));
  const sold = pieces(orders.filter((o) => SOLD.includes(o.status)));

  const stats: ProductStats[] = products
    .filter((p) => p.active || byProduct.has(p.id) || ordered.has(p.id))
    .map((p) => {
      const ev = byProduct.get(p.id) ?? [];
      const of = (t: string) => ev.filter((e) => e.type === t);
      const views = of("product_view");
      const viewed = new Set(views.map((e) => e.visitor));
      const keen = new Set([...of("cart_add"), ...of("whatsapp_product")].map((e) => e.visitor).filter((v) => viewed.has(v)));
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        stock: p.variants.reduce((s, v) => s + v.stock, 0),
        featured: p.featured,
        views: views.length,
        viewers: viewed.size,
        wishlists: Math.max(0, of("wishlist_add").length - of("wishlist_remove").length),
        carts: of("cart_add").length,
        whatsapp: of("whatsapp_product").length,
        tryons: of("tryon_open").length,
        ordered: ordered.get(p.id) ?? 0,
        sold: sold.get(p.id) ?? 0,
        interest: viewed.size ? keen.size / viewed.size : 0,
      };
    });

  const daily = [...group(sorted, (e) => ist(e.ts))].map(([day, list]) => ({ day, visitors: uniq(list, "visitor") }));

  return {
    funnel,
    exits,
    checkoutStops,
    products: stats,
    daily,
    searches: counts(events.filter((e) => e.type === "search" && e.detail).map((e) => e.detail!)),
    sources: counts(sessions.map((s) => s[0].source || "direct")),
    devices: counts(sessions.map((s) => s[0].device || "phone")),
    insights: insights(stats, funnel),
  };
}

/** Plain rules, so every verdict can be explained with the numbers behind it. */
function insights(stats: ProductStats[], funnel: { label: string; value: number }[]): Insight[] {
  const out: Insight[] = [];
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  const judged = stats.filter((p) => p.viewers >= MIN_VIEWERS);
  const all = stats.reduce((s, p) => s + p.viewers, 0);
  const average = all ? stats.reduce((s, p) => s + p.interest * p.viewers, 0) / all : 0;
  const add = (tone: Insight["tone"], list: ProductStats[], make: (p: ProductStats) => [string, string]) =>
    list.slice(0, 3).forEach((p) => {
      const [title, note] = make(p);
      out.push({ tone, title, note, slug: p.slug });
    });

  add("act", stats.filter((p) => p.stock === 0 && p.viewers >= 5).sort((a, b) => b.viewers - a.viewers), (p) => [
    `Restock ${p.name}`,
    `Sold out, yet ${p.viewers} people looked at it.`,
  ]);
  add("good", judged.filter((p) => average > 0 && p.interest >= average * 1.5).sort((a, b) => b.interest - a.interest), (p) => [
    `${p.name} is doing well`,
    `${pct(p.interest)} of viewers wanted it (shop average ${pct(average)}).${p.featured ? "" : " Try featuring it on the homepage."}`,
  ]);
  add("bad", judged.filter((p) => p.stock > 0 && p.interest <= average / 2).sort((a, b) => b.viewers - a.viewers), (p) => [
    `${p.name} gets looks but little interest`,
    `${p.viewers} viewers, ${pct(p.interest)} wanted it (shop average ${pct(average)}). Check the price and the first photo.`,
  ]);
  add("act", stats.filter((p) => p.wishlists >= 5 && p.carts * 2 < p.wishlists).sort((a, b) => b.wishlists - a.wishlists), (p) => [
    `${p.name} is saved but not bought`,
    `${p.wishlists} wishlists against ${p.carts} cart adds. A small offer or an Instagram story may tip them.`,
  ]);

  let worst: { from: string; to: string; lost: number } | null = null;
  for (let i = 1; i < funnel.length; i++) {
    const before = funnel[i - 1].value;
    if (before < MIN_VIEWERS) continue;
    const lost = 1 - funnel[i].value / before;
    if (!worst || lost > worst.lost) worst = { from: funnel[i - 1].label, to: funnel[i].label, lost };
  }
  if (worst) out.unshift({ tone: "bad", title: `Biggest drop: “${worst.from}” → “${worst.to}”`, note: `${pct(worst.lost)} of visits stop between these two steps.` });
  return out;
}
