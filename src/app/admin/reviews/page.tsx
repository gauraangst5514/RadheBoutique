import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { ModerationButtons } from "./ModerationButtons";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  await requireAdminPage();
  let reviews;
  try {
    reviews = await db.listReviews({ includeHidden: true });
  } catch (e) {
    console.error("reviews", e);
    return <p className="rounded-2xl bg-[#FDEBD9] p-4 font-bold text-[#7A3A06]">Run supabase/features.sql once in the Supabase SQL editor, then reload.</p>;
  }
  const products = new Map((await db.getProductsByIds([...new Set(reviews.map((r) => r.productId))])).map((p) => [p.id, p]));
  const banned = new Set(await db.listReviewBans().catch((): string[] => []));
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-3">
      <h1 className="font-display m-0 text-[40px] leading-none">REVIEWS</h1>
      {!reviews.length && <p className="text-muted">No reviews yet.</p>}
      {reviews.map((r) => (
        <article key={r.id} className={`flex flex-col gap-1.5 rounded-2xl border border-line bg-paper p-3 ${r.hidden ? "opacity-60" : ""}`}>
          <strong>{"★".repeat(r.rating)} {products.get(r.productId) && <Link href={`/p/${products.get(r.productId)!.slug}`}>{products.get(r.productId)!.name}</Link>}</strong>
          <p className="m-0 break-words text-sm">{r.body}</p>
          <span className="text-xs text-muted">{r.name} · <a href={`https://wa.me/91${r.phone}`}>{r.phone}</a>{r.verified ? " · verified buyer" : ""}{r.hidden ? " · hidden" : ""}{banned.has(r.phone) ? " · BANNED" : ""}</span>
          <ModerationButtons id={r.id} hidden={r.hidden} phone={r.phone} banned={banned.has(r.phone)} />
        </article>
      ))}
    </div>
  );
}
