"use client";
import { useState } from "react";

export interface PublicReview {
  name: string;
  rating: number;
  body: string;
  verified: boolean;
  createdAt: string;
}

const stars = (n: number) => "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
const input = "min-h-12 w-full rounded-xl border border-[#D9B8C4] bg-white px-3.5 text-base";

export function Reviews({ productId, initial }: { productId: string; initial: PublicReview[] }) {
  const [list, setList] = useState(initial);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", rating: 0, body: "", website: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const average = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ productId, ...f }) }).catch(() => null);
    const d = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok) return setError(d?.error ?? "Couldn't post. Please try again.");
    setList([d.review, ...list]);
    setOpen(false);
    setDone(true);
  }

  return (
    <section id="reviews" className="mt-16 flex max-w-[640px] flex-col gap-4">
      <h2 className="font-display m-0 text-[34px] leading-none md:text-[48px]">REVIEWS</h2>
      {list.length > 0 ? (
        <p className="m-0 font-bold"><span className="text-saffron">{stars(Math.round(average))}</span> {average.toFixed(1)} · {list.length} review{list.length === 1 ? "" : "s"}</p>
      ) : (
        <p className="m-0 text-muted">No reviews yet. Be the first.</p>
      )}
      {done ? (
        <p role="status" className="m-0 rounded-2xl bg-[#E4F2EB] p-3 font-bold text-ok">Thank you! Your review is up.</p>
      ) : !open ? (
        <button onClick={() => setOpen(true)} className="min-h-12 cursor-pointer self-start rounded-full border-2 border-ink bg-transparent px-6 font-bold">Write a review</button>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-[20px] border border-line bg-paper p-4">
          <div role="radiogroup" aria-label="Your rating" className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" role="radio" aria-checked={f.rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} key={n} onClick={() => setF({ ...f, rating: n })} className="size-11 cursor-pointer border-0 bg-transparent text-3xl text-saffron">
                {n <= f.rating ? "★" : "☆"}
              </button>
            ))}
          </div>
          <input aria-label="Your name" placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={input} />
          <input aria-label="Mobile number" inputMode="numeric" placeholder="Mobile number (never shown)" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, "").slice(-10) })} className={input} />
          <textarea aria-label="Your review" placeholder="How was it?" rows={3} maxLength={600} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} className={`${input} py-3`} />
          <input tabIndex={-1} autoComplete="off" aria-hidden value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} className="hidden" />
          {error && <p role="alert" className="m-0 font-bold text-bad">{error}</p>}
          <button disabled={busy} className="min-h-12 cursor-pointer rounded-full border-0 bg-pink font-bold text-white disabled:opacity-60">{busy ? "Posting…" : "Post review"}</button>
        </form>
      )}
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {list.map((r, k) => (
          <li key={r.createdAt + k} className="flex flex-col gap-1 border-b border-line pb-3">
            <span className="text-saffron" aria-label={`${r.rating} out of 5`}>{stars(r.rating)}</span>
            <p className="m-0 break-words text-[15px] leading-relaxed">{r.body}</p>
            <span className="text-xs text-muted">
              {r.name} · {new Date(r.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })}
              {r.verified && <strong className="text-ok"> · Verified buyer</strong>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
