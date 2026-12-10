import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const money = z.number().min(0).max(100000);
const schema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/, "Use 3 to 20 letters and numbers"),
    kind: z.enum(["percent", "flat", "gift"]), // no free-shipping coupons: shipping is a flat fee on every order
    value: money,
    gift: z.string().trim().max(60).nullable().default(null),
    minOrder: money.default(0),
    maxDiscount: money.nullable().default(null),
    maxUses: z.number().int().min(1).max(100000).nullable().default(null),
    oncePerPhone: z.boolean().default(false),
    expiresOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
    showOnSite: z.boolean().default(false),
  })
  .refine((c) => c.kind === "gift" || c.value > 0, "Enter how much is off")
  .refine((c) => c.kind !== "gift" || !!c.gift, "Write what the free gift is")
  .refine((c) => c.kind !== "percent" || c.value <= 90, "Percent off can be 90 at most");

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  try {
    if (await db.getCoupon(parsed.data.code)) return NextResponse.json({ error: "That code already exists" }, { status: 409 });
    const c = parsed.data;
    await db.createCoupon({ ...c, value: c.kind === "gift" ? 0 : c.value, gift: c.kind === "gift" ? c.gift : null, batch: null, active: true, createdAt: new Date().toISOString() });
  } catch (e) {
    console.error("coupon", e);
    return NextResponse.json({ error: "Couldn't save. Has supabase/features.sql been run?" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
  const parsed = z.object({ code: z.string(), active: z.boolean() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  await db.setCouponActive(parsed.data.code, parsed.data.active);
  return NextResponse.json({ ok: true });
}
