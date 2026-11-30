"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function ModerationButtons({ id, hidden, phone, banned }: { id: string; hidden: boolean; phone: string; banned: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  async function send(body: object) {
    setError(null);
    const r = await fetch("/api/admin/reviews", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) return setError((await r.json().catch(() => ({}))).error ?? "Didn't work");
    router.refresh();
  }
  const btn = "min-h-11 cursor-pointer rounded-full px-4 text-sm font-bold";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!banned && <button onClick={() => send({ id, hidden: !hidden })} className={`${btn} border-2 border-ink bg-transparent`}>{hidden ? "Show again" : "Hide from website"}</button>}
      <button
        onClick={() => (banned || confirm(`Ban ${phone}? All their reviews are hidden and they can't post again.`)) && send({ phone, banned: !banned })}
        className={`${btn} ${banned ? "border-2 border-ink bg-transparent" : "border-0 bg-bad text-white"}`}
      >
        {banned ? "Unban" : "Ban this person"}
      </button>
      {error && <span role="alert" className="text-sm font-bold text-bad">{error}</span>}
    </div>
  );
}
