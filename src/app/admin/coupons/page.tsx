import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { couponLabel } from "@/lib/coupons";
import { CouponsManager } from "./CouponsManager";
import { VouchersManager, type VoucherBatch } from "./VouchersManager";

export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  await requireAdminPage();
  let all, uses: Record<string, number>;
  try {
    [all, uses] = await Promise.all([db.listCoupons(), db.couponUseCounts()]);
  } catch (e) {
    console.error("coupons", e);
    return <p className="rounded-2xl bg-[#FDEBD9] p-4 font-bold text-[#7A3A06]">Run supabase/features.sql once in the Supabase SQL editor, then reload.</p>;
  }
  const offers = all.filter((c) => !c.batch).map((c) => ({ ...c, label: couponLabel(c), uses: uses[c.code] ?? 0 }));

  const batches = new Map<string, VoucherBatch>();
  for (const c of all) {
    if (!c.batch) continue;
    const b = batches.get(c.batch) ?? { batch: c.batch, label: couponLabel(c), expiresOn: c.expiresOn, createdAt: c.createdAt, count: 0, used: 0, active: 0 };
    b.count++;
    if (uses[c.code]) b.used++;
    if (c.active) b.active++;
    batches.set(c.batch, b);
  }

  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-4">
      <h1 className="font-display m-0 text-[40px] leading-none">OFFERS</h1>
      <CouponsManager coupons={offers} />
      <h2 id="vouchers" className="font-display m-0 mt-6 text-[32px] leading-none">PRINTED VOUCHERS</h2>
      <p className="m-0 text-sm text-muted">
        Hand one to each customer who visits the shop. Every slip has its own code that works once, plus a QR that opens the website with the code already added.
      </p>
      <VouchersManager batches={[...batches.values()]} />
    </div>
  );
}
