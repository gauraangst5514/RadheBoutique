import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { couponLabel } from "@/lib/coupons";
import { CouponsManager } from "./CouponsManager";

export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  await requireAdminPage();
  let list;
  try {
    list = await Promise.all((await db.listCoupons()).map(async (c) => ({ ...c, label: couponLabel(c), uses: (await db.couponUses(c.code)).length })));
  } catch (e) {
    console.error("coupons", e);
    return <p className="rounded-2xl bg-[#FDEBD9] p-4 font-bold text-[#7A3A06]">Run supabase/features.sql once in the Supabase SQL editor, then reload.</p>;
  }
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-4">
      <h1 className="font-display m-0 text-[40px] leading-none">OFFERS</h1>
      <CouponsManager coupons={list} />
    </div>
  );
}
