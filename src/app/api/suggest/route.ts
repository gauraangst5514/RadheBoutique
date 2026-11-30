import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { goesWith } from "@/lib/suggest";

export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 30);
  if (!ids.length) return NextResponse.json({ products: [] });
  const [all, orders] = await Promise.all([db.listProducts(), db.listOrders(500)]);
  return NextResponse.json({ products: goesWith(all.filter((p) => ids.includes(p.id)), all, orders) });
}
