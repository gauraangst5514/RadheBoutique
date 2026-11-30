import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const maxDuration = 60;
// Only this host is ever fetched: where the supplier's pictures live.
const SUPPLIER = "https://cdn.shopify.com/";
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Copies a few products' supplier photos into our own storage. The admin button calls it until none are left. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
  const { skip = [] } = await req.json().catch(() => ({}));
  const waiting = (await db.listProducts({ includeInactive: true })).filter(
    (p) => !(skip as string[]).includes(p.id) && p.images.some((i) => i.url.startsWith(SUPPLIER)),
  );
  const batch = waiting.slice(0, 4);
  const failed: string[] = [];
  let copied = 0;
  for (const p of batch) {
    try {
      const images = [];
      for (const img of p.images) {
        if (!img.url.startsWith(SUPPLIER)) {
          images.push(img);
          continue;
        }
        const res = await fetch(img.url, { headers: { accept: "image/jpeg,image/png,image/webp" }, signal: AbortSignal.timeout(12_000) });
        const type = res.headers.get("content-type")?.split(";")[0] ?? "";
        if (!res.ok || !EXT[type]) throw new Error(`${res.status} ${type}`);
        const bytes = new Uint8Array(await res.arrayBuffer());
        if (bytes.length > 8 * 1024 * 1024) throw new Error("too large");
        images.push({ ...img, url: await db.saveImage({ name: `photo.${EXT[type]}`, type, bytes }) });
      }
      await db.updateProduct(p.id, { images });
      copied++;
    } catch (e) {
      console.warn("photo copy failed", p.slug, e instanceof Error ? e.message : e);
      failed.push(p.id);
    }
  }
  return NextResponse.json({ copied, failed, remaining: waiting.length - batch.length });
}
