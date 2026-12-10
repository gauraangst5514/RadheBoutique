"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export interface VoucherBatch {
  batch: string;
  label: string;
  expiresOn: string | null;
  createdAt: string;
  count: number;
  used: number;
  active: number;
}

const input = "min-h-12 w-full rounded-xl border border-[#D9B8C4] bg-white px-3.5 text-base";
const inDays = (n: number) => new Date(Date.now() + 330 * 60_000 + n * 86_400_000).toISOString().slice(0, 10);
const blank = () => ({ kind: "flat" as "flat" | "gift", value: "50", gift: "", minOrder: "299", expiresOn: inDays(60), count: "50" });

export function VouchersManager({ batches }: { batches: VoucherBatch[] }) {
  const router = useRouter();
  const [f, setF] = useState(blank);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send(method: "POST" | "PATCH", body: unknown) {
    setError(null);
    setBusy(true);
    const r = await fetch("/api/admin/vouchers", { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setError(d.error ?? "Didn't work");
    if (method === "POST") {
      setF(blank());
      router.push(`/admin/coupons/print/${d.batch}`);
    } else router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-paper p-4"
        onSubmit={(e) => {
          e.preventDefault();
          send("POST", {
            kind: f.kind,
            value: f.kind === "flat" ? Number(f.value) : 0,
            gift: f.kind === "gift" ? f.gift : null,
            minOrder: Number(f.minOrder || 0),
            expiresOn: f.expiresOn || null,
            count: Number(f.count),
          });
        }}
      >
        <div className="col-span-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Voucher type">
          {(["flat", "gift"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={f.kind === k}
              onClick={() => setF({ ...f, kind: k })}
              className={`min-h-12 cursor-pointer rounded-xl border-2 font-bold ${f.kind === k ? "border-pink bg-blush text-maroon" : "border-line bg-white text-ink"}`}
            >
              {k === "flat" ? "₹ off" : "Free gift"}
            </button>
          ))}
        </div>
        {f.kind === "flat" ? (
          <Field label="Rupees off"><input required type="number" min={1} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} className={input} /></Field>
        ) : (
          <Field label="The gift"><input required maxLength={60} value={f.gift} onChange={(e) => setF({ ...f, gift: e.target.value })} placeholder="Pearl studs" className={input} /></Field>
        )}
        <Field label="Minimum order ₹"><input type="number" min={0} value={f.minOrder} onChange={(e) => setF({ ...f, minOrder: e.target.value })} className={input} /></Field>
        <Field label="Last day"><input type="date" value={f.expiresOn} onChange={(e) => setF({ ...f, expiresOn: e.target.value })} className={input} /></Field>
        <Field label="How many slips"><input required type="number" min={1} max={500} value={f.count} onChange={(e) => setF({ ...f, count: e.target.value })} className={input} /></Field>
        <p className="col-span-2 m-0 text-xs text-muted">Each code works once. A code counts as used when the order is placed; cancel the order to free it again.</p>
        {error && <p role="alert" className="col-span-2 m-0 font-bold text-bad">{error}</p>}
        <button disabled={busy} className="col-span-2 min-h-[52px] cursor-pointer rounded-full border-0 bg-pink font-bold text-white disabled:opacity-60">
          {busy ? "Making codes…" : "Make vouchers and print"}
        </button>
      </form>

      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {batches.map((b) => (
          <li key={b.batch} className="flex flex-col gap-2 rounded-2xl border border-line bg-paper p-3">
            <span className="flex flex-col">
              <strong>{b.label}{b.active === 0 && " (off)"}</strong>
              <span className="text-sm text-muted">
                {b.count} slips · {b.used} used{b.expiresOn ? ` · till ${b.expiresOn}` : ""} · made {new Date(b.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </span>
            </span>
            <span className="flex flex-wrap gap-2">
              <Link href={`/admin/coupons/print/${b.batch}`} className="flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-bold text-cream no-underline">Print</Link>
              <button disabled={busy} onClick={() => send("PATCH", { batch: b.batch, active: b.active === 0 })} className="min-h-11 cursor-pointer rounded-full border-2 border-ink bg-transparent px-4 text-sm font-bold">
                {b.active === 0 ? "Turn on" : "Turn off all"}
              </button>
            </span>
          </li>
        ))}
        {!batches.length && <li className="text-muted">No vouchers yet.</li>}
      </ul>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1.5 text-sm font-bold">{label}{children}</label>;
}
