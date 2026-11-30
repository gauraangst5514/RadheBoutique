import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { EVENT_TYPES } from "@/lib/events";

const text = (max: number) => z.string().max(max);
const schema = z.object({
  visitor: text(40).min(6),
  session: text(40).min(6),
  type: z.enum(EVENT_TYPES),
  path: text(200),
  productId: text(60).optional(),
  detail: text(80).optional(),
  source: text(40).optional(),
  device: z.enum(["phone", "computer"]).optional(),
});

const BOT = /bot|crawl|spider|slurp|preview|headlesschrome|lighthouse|facebookexternalhit/i;

export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  // The family browsing their own shop (logged into admin) and search bots aren't customers.
  if (BOT.test(req.headers.get("user-agent") ?? "") || (await isAdmin())) return done;
  const raw = await req.text();
  if (raw.length > 2000) return done;
  try {
    const parsed = schema.safeParse(JSON.parse(raw));
    if (parsed.success) await db.addEvent({ ...parsed.data, ts: new Date().toISOString() });
  } catch (e) {
    console.warn("event not saved", e instanceof Error ? e.message : e);
  }
  return done;
}
