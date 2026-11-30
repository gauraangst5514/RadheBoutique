import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { rupees } from "@/lib/pricing";
import { analyse, totals, MIN_VIEWERS, type ProductStats } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const RANGES = [1, 7, 30, 90];
const SORTS = { views: "Views", interest: "Interest", wishlists: "Wishlists", carts: "Cart adds", ordered: "Ordered" } as const;
type Sort = keyof typeof SORTS;

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string; sort?: string }> }) {
  await requireAdminPage();
  const q = await searchParams;
  const days = RANGES.includes(Number(q.days)) ? Number(q.days) : 7;
  const sort: Sort = q.sort && q.sort in SORTS ? (q.sort as Sort) : "views";

  // "Today" starts at midnight in India; longer ranges include today.
  const day = 864e5;
  const midnight = Math.floor((Date.now() + 330 * 60_000) / day) * day - 330 * 60_000;
  const since = new Date(midnight - (days - 1) * day).toISOString();
  const before = new Date(midnight - (2 * days - 1) * day).toISOString();

  let loaded;
  try {
    loaded = await Promise.all([db.listEvents(before), db.listOrders(1000), db.listProducts({ includeInactive: true })]);
  } catch (e) {
    console.error("analytics", e);
    return (
      <div className="flex flex-col gap-3">
        <h1 className="font-display m-0 text-[40px] leading-none">ANALYTICS</h1>
        <p className="m-0 rounded-2xl bg-[#FDEBD9] p-4 font-bold text-[#7A3A06]">
          Analytics isn&apos;t set up in the database yet. In Supabase, open the SQL editor, run the file supabase/analytics.sql once, then reload this page.
        </p>
      </div>
    );
  }
  const [{ events, truncated }, orders, products] = loaded;
  const now = events.filter((e) => e.ts >= since);
  const prev = events.filter((e) => e.ts < since);
  const ordersNow = orders.filter((o) => o.createdAt >= since);
  const t = totals(now, ordersNow);
  const p = totals(prev, orders.filter((o) => o.createdAt >= before && o.createdAt < since));
  const a = analyse(now, ordersNow, products);
  // Products nobody touched are counted below the table instead of filling it with zeros.
  const active = a.products.filter((r) => r.views || r.wishlists || r.carts || r.whatsapp || r.tryons || r.ordered);
  const rows = [...active].sort((x, y) => y[sort] - x[sort] || y.views - x.views);

  const tile = (label: string, key: keyof typeof t, money = false) => {
    const change = p[key] ? Math.round(((t[key] - p[key]) / p[key]) * 100) : null;
    return (
      <div className="flex flex-col gap-1 rounded-2xl border border-line bg-paper p-3.5">
        <span className="text-xs font-bold uppercase tracking-wider text-muted">{label}</span>
        <span className="font-display text-[30px] leading-none">{money ? rupees(t[key]) : t[key]}</span>
        <span className={`text-xs font-bold ${change === null ? "text-muted" : change >= 0 ? "text-ok" : "text-bad"}`}>
          {change === null ? "no earlier data" : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change)}% vs before`}
        </span>
      </div>
    );
  };
  const chip = (on: boolean) => `rounded-full px-3.5 py-2 text-sm font-bold no-underline ${on ? "bg-ink text-cream" : "border border-[#D9B8C4] bg-paper text-ink"}`;
  const peak = Math.max(1, ...a.daily.map((d) => d.visitors));

  return (
    <div className="flex flex-col gap-7">
      <section className="flex flex-col gap-3">
        <h1 className="font-display m-0 text-[40px] leading-none">ANALYTICS</h1>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <Link key={r} href={`/admin/analytics?days=${r}&sort=${sort}`} className={chip(r === days)}>{r === 1 ? "Today" : `${r} days`}</Link>
          ))}
        </div>
        {truncated && <p className="m-0 text-sm font-bold text-bad">Too many events to read at once, so older ones are left out. Pick a shorter range.</p>}
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {tile("Visitors", "visitors")}
          {tile("Visits", "visits")}
          {tile("Product views", "productViews")}
          {tile("Wishlists", "wishlists")}
          {tile("Add to cart", "cartAdds")}
          {tile("WhatsApp taps", "whatsappTaps")}
          {tile("Orders sent", "orders")}
          {tile("Confirmed sales", "sales", true)}
        </div>
        {now.length === 0 && <p className="m-0 text-muted">No shopper activity in this period yet. Your own visits aren&apos;t counted while you&apos;re logged in here.</p>}
      </section>

      {a.daily.length > 1 && (
        <Box title="VISITORS BY DAY">
          <div className="flex h-36 items-end gap-0.5">
            {a.daily.map((d) => (
              <div key={d.day} title={`${d.day}: ${d.visitors} visitors`} className="flex-1 rounded-t bg-pink" style={{ height: `${(d.visitors / peak) * 100}%` }} />
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted"><span>{a.daily[0].day}</span><span>peak {peak}</span><span>{a.daily[a.daily.length - 1].day}</span></div>
        </Box>
      )}

      <Box title="WHAT TO DO">
        {a.insights.length === 0 ? (
          <p className="m-0 text-muted">Not enough data for a verdict yet. A product needs about {MIN_VIEWERS} viewers before it is judged.</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {a.insights.map((i) => (
              <li key={i.title} className={`rounded-2xl p-3 ${i.tone === "good" ? "bg-[#E4F2EB]" : i.tone === "bad" ? "bg-[#FBE4E7]" : "bg-[#FDEBD9]"}`}>
                <p className="m-0 font-bold">{i.slug ? <Link href={`/p/${i.slug}`}>{i.title}</Link> : i.title}</p>
                <p className="m-0 text-sm">{i.note}</p>
              </li>
            ))}
          </ul>
        )}
      </Box>

      <Box title="WHERE THEY DROP OFF">
        <Bars items={a.funnel} of={a.funnel[0].value} share />
        <h3 className="m-0 mt-2 text-sm font-bold">Last page seen, in visits with no order</h3>
        <Bars items={a.exits} />
        {a.checkoutStops.length > 0 && (
          <>
            <h3 className="m-0 mt-2 text-sm font-bold">Inside checkout</h3>
            <Bars items={a.checkoutStops} />
          </>
        )}
      </Box>

      <Box title="PRODUCTS">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SORTS) as Sort[]).map((s) => (
            <Link key={s} href={`/admin/analytics?days=${days}&sort=${s}`} scroll={false} className={chip(s === sort)}>{SORTS[s]}</Link>
          ))}
        </div>
        <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="text-left">
                {["Product", "Views", "People", "♥", "Cart", "WhatsApp", "Try-on", "Ordered", "Sold", "Interest", "Stock"].map((h) => (
                  <th key={h} className="whitespace-nowrap px-3 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r: ProductStats) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="min-w-[160px] px-3 py-2 font-bold"><Link href={`/admin/products/${r.id}`}>{r.name}</Link></td>
                  {[r.views, r.viewers, r.wishlists, r.carts, r.whatsapp, r.tryons, r.ordered, r.sold].map((v, k) => (
                    <td key={k} className="px-3 py-2">{v}</td>
                  ))}
                  <td className="px-3 py-2">{r.viewers >= MIN_VIEWERS ? `${Math.round(r.interest * 100)}%` : "–"}</td>
                  <td className={`px-3 py-2 ${r.stock ? "" : "font-bold text-bad"}`}>{r.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {a.products.length > active.length && <p className="m-0 text-sm font-bold">{a.products.length - active.length} products had no activity in this period.</p>}
        <p className="m-0 text-xs text-muted">Interest = share of viewers who added it to cart or tapped WhatsApp. Shown from {MIN_VIEWERS} viewers.</p>
      </Box>

      <Box title="WHAT THEY SEARCHED"><Bars items={a.searches} /></Box>

      <div className="grid gap-7 md:grid-cols-2">
        <Box title="WHERE THEY CAME FROM"><Bars items={a.sources} /></Box>
        <Box title="DEVICE"><Bars items={a.devices} /></Box>
      </div>
    </div>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="font-display m-0 text-[28px] leading-none">{title}</h2>
      {children}
    </section>
  );
}

function Bars({ items, of, share }: { items: { label: string; value: number }[]; of?: number; share?: boolean }) {
  const max = of ?? Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="m-0 text-sm text-muted">Nothing yet.</p>;
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {items.slice(0, 8).map((i) => (
        <li key={i.label} className="flex flex-col gap-1">
          <span className="flex justify-between gap-3 text-sm">
            <span>{i.label}</span>
            <strong>{i.value}{share && max ? ` · ${Math.round((i.value / max) * 100)}%` : ""}</strong>
          </span>
          <span className="h-2 overflow-hidden rounded-full bg-[#F0DDE4]"><span className="block h-full rounded-full bg-maroon" style={{ width: `${max ? (i.value / max) * 100 : 0}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}
