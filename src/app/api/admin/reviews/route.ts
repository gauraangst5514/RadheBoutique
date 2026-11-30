import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
  const parsed = z
    .union([z.object({ id: z.string().min(1), hidden: z.boolean() }), z.object({ phone: z.string().regex(/^\d{10}$/), banned: z.boolean() })])
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const d = parsed.data;
  try {
    if ("phone" in d) await db.setReviewBan(d.phone, d.banned);
    else await db.setReviewHidden(d.id, d.hidden);
  } catch (e) {
    console.error("review moderation", e);
    return NextResponse.json({ error: "Couldn't save. Run supabase/features.sql again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
