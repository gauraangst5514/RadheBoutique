import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { telegram, telegramReady } from "@/lib/notify";

/** Who has messaged the bot recently, so their chat ID can be copied into TELEGRAM_CHAT_IDS. */
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
  if (!process.env.TELEGRAM_BOT_TOKEN) return NextResponse.json({ error: "TELEGRAM_BOT_TOKEN isn't set in Vercel yet." }, { status: 400 });
  try {
    const me = await telegram("getMe", {});
    const updates: { message?: { chat: { id: number; first_name?: string; last_name?: string; username?: string; title?: string } } }[] = await telegram("getUpdates", { limit: 100 });
    const chats = new Map<number, string>();
    for (const u of updates) {
      const c = u.message?.chat;
      if (c) chats.set(c.id, c.title || [c.first_name, c.last_name].filter(Boolean).join(" ") || c.username || String(c.id));
    }
    return NextResponse.json({ bot: me.username, chats: [...chats].map(([id, name]) => ({ id: String(id), name })) });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Telegram didn't answer" }, { status: 502 });
  }
}

/** Send a test alert to every chat in TELEGRAM_CHAT_IDS. */
export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please log in again" }, { status: 401 });
  if (!telegramReady()) return NextResponse.json({ error: "Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_IDS in Vercel first." }, { status: 400 });
  const ids = (process.env.TELEGRAM_CHAT_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const res = await Promise.allSettled(ids.map((chat_id) => telegram("sendMessage", { chat_id, text: "✅ Radhe Boutique alerts are working. New orders will show up here." })));
  const failed = res.filter((r) => r.status === "rejected").length;
  return failed ? NextResponse.json({ error: `${failed} of ${ids.length} chats didn't get it. Have they pressed Start in the bot?` }, { status: 502 }) : NextResponse.json({ ok: true, sent: ids.length });
}
