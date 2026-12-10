"use client";
import { useState } from "react";

export function AlertsSetup() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [chats, setChats] = useState<{ id: string; name: string }[] | null>(null);
  const [busy, setBusy] = useState(false);

  async function call(method: "GET" | "POST") {
    setBusy(true);
    setMsg(null);
    const r = await fetch("/api/admin/telegram", { method }).catch(() => null);
    const d = await r?.json().catch(() => ({}));
    setBusy(false);
    if (!r?.ok) return setMsg({ ok: false, text: d?.error ?? "Didn't work" });
    if (method === "GET") {
      setChats(d.chats);
      if (!d.chats.length) setMsg({ ok: false, text: `Nobody has messaged @${d.bot} yet. Open it in Telegram, press Start, then try again.` });
    } else setMsg({ ok: true, text: `Sent to ${d.sent} phone${d.sent === 1 ? "" : "s"}.` });
  }

  const btn = "min-h-12 flex-1 cursor-pointer rounded-full font-bold disabled:opacity-60";
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <button disabled={busy} onClick={() => call("GET")} className={`${btn} border-2 border-ink bg-transparent`}>Find chat IDs</button>
        <button disabled={busy} onClick={() => call("POST")} className={`${btn} border-0 bg-pink text-white`}>Send test alert</button>
      </div>
      {chats && chats.length > 0 && (
        <div className="flex flex-col gap-2 rounded-2xl border border-line bg-paper p-3">
          {chats.map((c) => (
            <span key={c.id} className="flex justify-between gap-2"><span>{c.name}</span><code className="font-bold">{c.id}</code></span>
          ))}
          <span className="text-sm text-muted">For Vercel: <code className="select-all font-bold text-ink">{chats.map((c) => c.id).join(",")}</code></span>
        </div>
      )}
      {msg && <p role="status" className={`m-0 font-bold ${msg.ok ? "text-ok" : "text-bad"}`}>{msg.text}</p>}
    </div>
  );
}
