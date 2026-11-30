"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** Shown while any product still loads its picture from the supplier's website. */
export function ImportPhotos({ count }: { count: number }) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    let copied = 0;
    const skip: string[] = [];
    for (;;) {
      setStatus(`Copying… ${copied} of ${count} done. Keep this page open.`);
      const r = await fetch("/api/admin/import-photos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ skip }) }).catch(() => null);
      if (!r?.ok) {
        setStatus(`Stopped after ${copied}. Press the button to continue.`);
        break;
      }
      const d = await r.json();
      copied += d.copied;
      skip.push(...d.failed);
      if (!d.remaining) {
        setStatus(`Done: ${copied} copied${skip.length ? `, ${skip.length} couldn't be copied` : ""}.`);
        break;
      }
    }
    setBusy(false);
    router.refresh();
  }

  if (!count && !status) return null;
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-[#FDEBD9] p-3 text-sm font-bold text-[#7A3A06]">
      {count > 0 && <p className="m-0">{count} products still load photos from the supplier&apos;s website. Copy them so they can&apos;t disappear.</p>}
      {count > 0 && <button onClick={run} disabled={busy} className="min-h-11 cursor-pointer self-start rounded-full border-0 bg-ink px-5 font-bold text-cream disabled:opacity-60">Copy into our storage</button>}
      {status && <p role="status" className="m-0">{status}</p>}
    </div>
  );
}
