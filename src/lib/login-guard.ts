import "server-only";
import { createHmac } from "crypto";
import { db } from "@/lib/db";

/** Stops password guessing: 5 wrong tries from one connection, or 100 in total, locks login for 15 minutes. */
const WINDOW = 15 * 60_000;
const PER_PERSON = 5;
const EVERYONE = 100;
// Used if supabase/security.sql hasn't been run: weaker, as each server instance counts on its own.
let memory: { key: string; at: number }[] = [];

export function clientKey(req: Request) {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  // Only a scrambled form of the address is kept.
  return createHmac("sha256", process.env.ADMIN_SECRET || "rb").update(ip).digest("hex").slice(0, 32);
}

export async function locked(key: string) {
  const since = Date.now() - WINDOW;
  memory = memory.filter((f) => f.at >= since);
  const stored = await db.listLoginFails(new Date(since).toISOString()).catch(() => null);
  const keys = stored ?? memory.map((f) => f.key);
  return keys.filter((k) => k === key).length >= PER_PERSON || keys.length >= EVERYONE;
}

export async function recordFail(key: string) {
  memory.push({ key, at: Date.now() });
  await db.addLoginFail(key).catch((e) => console.warn("login guard: run supabase/security.sql", e instanceof Error ? e.message : e));
}
