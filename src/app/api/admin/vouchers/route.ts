import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Coupon } from "@/lib/types";

// No 0/O, 1/I/L or 5/S: easy to read off a printed slip and type on a phone.
const ALPHABET = "ABCDEFGHJKMNPQRTUVWXYZ2346789";
const newCode = () => "RB" + Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

const schema = z
  .object({
    kind: z.enum(["gift", "flat"]),
    value: z.number().min(0).max(100000).default(0),
    gift: z.string().trim().max(60).nullable().default(null),
    minOrder: z.number().min(0).max(100000).default(0),
    expiresOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
    count: z.number().int().min(1).max(500),
  })
  .refine((v) => v.kind !== "flat" || v.value > 0, "Enter how many rupees off")
  .refine((v) => v.kind !== "gift" || !!v.gift, "Write what the free gift is");

/** Make a batch of single-use printed vouchers. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const v = parsed.data;
  const now = new Date();
  const ist = new Date(now.getTime() + 330 * 60_000).toISOString();
  const batch = `${ist.slice(0, 10)}-${ist.slice(11, 13)}${ist.slice(14, 16)}-${newCode().slice(2, 5)}`;
  const codes = new Set<string>();
  while (codes.size < v.count) codes.add(newCode());
  const list: Coupon[] = [...codes].map((code) => ({
    code,
    kind: v.kind,
    value: v.kind === "gift" ? 0 : v.value,
    gift: v.kind === "gift" ? v.gift : null,
    minOrder: v.minOrder,
    maxDiscount: null,
    maxUses: 1,
    oncePerPhone: false,
    expiresOn: v.expiresOn,
    showOnSite: false,
    active: true,
    batch,
    createdAt: now.toISOString(),
  }));
  try {
    await db.createCoupons(list);
  } catch (e) {
    console.error("vouchers", e);
    return NextResponse.json({ error: "Couldn't save. Run supabase/vouchers.sql once in the Supabase SQL editor, then try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, batch });
}

/** Turn a whole batch on or off (for example if a stack of slips goes missing). */
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
  const parsed = z.object({ batch: z.string().min(1), active: z.boolean() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  await db.setBatchActive(parsed.data.batch, parsed.data.active);
  return NextResponse.json({ ok: true });
}
