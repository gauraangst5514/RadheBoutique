import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkCoupon, couponLabel } from "@/lib/coupons";
import { OrderError, orderRequestSchema, priceCart } from "@/lib/orders";

/** Offers the shop chose to show on the website. */
export async function GET() {
  const today = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  const all = await db.listCoupons().catch(() => []);
  return NextResponse.json({
    offers: all.filter((c) => c.active && c.showOnSite && !c.batch && (!c.expiresOn || c.expiresOn >= today)).map((c) => ({ code: c.code, label: couponLabel(c) })),
  });
}

const schema = z.object({ code: z.string().trim().min(1).max(30), lines: orderRequestSchema.shape.lines });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a code." }, { status: 400 });
  try {
    const { totals } = await priceCart(parsed.data.lines, "whatsapp");
    const res = await checkCoupon(parsed.data.code, totals.subtotal - totals.discount);
    if ("error" in res) return NextResponse.json(res, { status: 400 });
    const { code, kind, value, minOrder, maxDiscount, gift } = res.coupon;
    return NextResponse.json({ coupon: { code, kind, value, minOrder, maxDiscount, gift } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof OrderError ? e.message : "Couldn't check that code." }, { status: 400 });
  }
}
