import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({
  productId: z.string().min(1).max(60),
  name: z.string().trim().min(2, "Enter your name").max(40),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  rating: z.number().int().min(1, "Pick a star rating").max(5),
  body: z.string().trim().min(3, "Write a few words").max(600),
  website: z.string().max(0).optional(), // hidden box that only bots fill in
});
const SOLD = ["paid", "confirmed", "shipped", "delivered", "cod_confirmed"];

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { productId, name, phone, rating, body } = parsed.data;
  const d = { productId, name, phone, rating, body };
  try {
    const [product] = await db.getProductsByIds([d.productId]);
    if (!product?.active) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    // The catch keeps reviews working if the bans table hasn't been created yet.
    if ((await db.listReviewBans().catch((): string[] => [])).includes(d.phone)) return NextResponse.json({ error: "This number can't post reviews." }, { status: 403 });
    const all = await db.listReviews({ includeHidden: true });
    const mine = all.filter((r) => r.phone === d.phone);
    if (mine.some((r) => r.productId === d.productId)) return NextResponse.json({ error: "You've already reviewed this one. Thank you!" }, { status: 409 });
    if (mine.filter((r) => Date.now() - Date.parse(r.createdAt) < 864e5).length >= 5) return NextResponse.json({ error: "That's a lot of reviews for one day. Try tomorrow." }, { status: 429 });
    // "Verified buyer" = this number has a confirmed order containing the product.
    const verified = (await db.listOrders(1000)).some((o) => SOLD.includes(o.status) && o.customer.phone === d.phone && o.items.some((i) => i.productId === d.productId));
    await db.addReview({ ...d, verified });
    return NextResponse.json({ review: { name: d.name, rating: d.rating, body: d.body, verified, createdAt: new Date().toISOString() } });
  } catch (e) {
    console.error("review", e);
    return NextResponse.json({ error: "Reviews aren't available right now." }, { status: 500 });
  }
}
