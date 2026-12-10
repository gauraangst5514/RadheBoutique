"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Coupon } from "@/lib/types";

const input = "min-h-12 w-full rounded-xl border border-[#D9B8C4] bg-white px-3.5 text-base";
const blank = { code: "", kind: "percent", value: "10", gift: "", minOrder: "", maxDiscount: "", maxUses: "", expiresOn: "", oncePerPhone: false, showOnSite: true };

export function CouponsManager({ coupons }: { coupons: (Coupon & { label: string; uses: number })[] }) {
  const router = useRouter();
  const [f, setF] = useState(blank);
  const [error, setError] = useState<string | null>(null);
  const num = (v: string) => (v ? Number(v) : null);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function send(method: "POST" | "PATCH", body: unknown) {
    setError(null);
    const r = await fetch("/api/admin/coupons", { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) return setError((await r.json().catch(() => ({}))).error ?? "Didn't work");
    if (method === "POST") setF(blank);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-paper p-4"
        onSubmit={(e) => {
          e.preventDefault();
          send("POST", {
            code: f.code,
            kind: f.kind,
            value: f.kind === "gift" ? 0 : Number(f.value),
            gift: f.kind === "gift" ? f.gift : null,
            minOrder: Number(f.minOrder || 0),
            maxDiscount: f.kind === "percent" ? num(f.maxDiscount) : null,
            maxUses: num(f.maxUses),
            expiresOn: f.expiresOn || null,
            oncePerPhone: f.oncePerPhone,
            showOnSite: f.showOnSite,
          });
        }}
      >
        <Field label="Code"><input required value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} placeholder="FIRST10" className={input} /></Field>
        <Field label="Type">
          <select value={f.kind} onChange={set("kind")} className={input}>
            <option value="percent">Percent off</option>
            <option value="flat">₹ off</option>
            <option value="gift">Free gift</option>
          </select>
        </Field>
        {f.kind === "gift" ? (
          <Field label="The gift"><input required maxLength={60} value={f.gift} onChange={set("gift")} placeholder="Pearl studs" className={input} /></Field>
        ) : (
          <Field label={f.kind === "percent" ? "Percent" : "Rupees off"}><input required type="number" min={1} value={f.value} onChange={set("value")} className={input} /></Field>
        )}
        {f.kind === "percent" && <Field label="Max ₹ off (optional)"><input type="number" min={1} value={f.maxDiscount} onChange={set("maxDiscount")} className={input} /></Field>}
        <Field label="Minimum order ₹"><input type="number" min={0} value={f.minOrder} onChange={set("minOrder")} className={input} /></Field>
        <Field label="Total uses (optional)"><input type="number" min={1} value={f.maxUses} onChange={set("maxUses")} className={input} /></Field>
        <Field label="Last day (optional)"><input type="date" value={f.expiresOn} onChange={set("expiresOn")} className={input} /></Field>
        <label className="col-span-2 flex min-h-11 items-center gap-3 font-bold"><input type="checkbox" checked={f.oncePerPhone} onChange={(e) => setF({ ...f, oncePerPhone: e.target.checked })} className="size-5 accent-pink" /> Once per mobile number</label>
        <label className="col-span-2 flex min-h-11 items-center gap-3 font-bold"><input type="checkbox" checked={f.showOnSite} onChange={(e) => setF({ ...f, showOnSite: e.target.checked })} className="size-5 accent-pink" /> Show as an offer in the cart</label>
        {error && <p role="alert" className="col-span-2 m-0 font-bold text-bad">{error}</p>}
        <button className="col-span-2 min-h-[52px] cursor-pointer rounded-full border-0 bg-pink font-bold text-white">Create offer</button>
      </form>

      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {coupons.map((c) => (
          <li key={c.code} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper p-3">
            <span className="flex flex-col">
              <strong>{c.code}{!c.active && " (off)"}</strong>
              <span className="text-sm text-muted">{c.label} · used {c.uses}{c.maxUses ? ` of ${c.maxUses}` : ""}{c.expiresOn ? ` · till ${c.expiresOn}` : ""}</span>
            </span>
            <button onClick={() => send("PATCH", { code: c.code, active: !c.active })} className="min-h-11 cursor-pointer rounded-full border-2 border-ink bg-transparent px-4 text-sm font-bold">
              {c.active ? "Turn off" : "Turn on"}
            </button>
          </li>
        ))}
        {!coupons.length && <li className="text-muted">No offers yet.</li>}
      </ul>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1.5 text-sm font-bold">{label}{children}</label>;
}
