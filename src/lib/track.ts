import type { EventType } from "@/lib/events";

/**
 * Sends one anonymous shopping event. It must never slow down or break the shop,
 * so every failure is ignored.
 */
const IDLE = 30 * 60_000;
const id = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

function ids() {
  let visitor = localStorage.getItem("rb-visitor");
  if (!visitor) localStorage.setItem("rb-visitor", (visitor = id()));
  let s: { id: string; at: number; source: string } | null = JSON.parse(localStorage.getItem("rb-session") || "null");
  if (!s || Date.now() - s.at > IDLE) s = { id: id(), at: 0, source: source() };
  s.at = Date.now();
  localStorage.setItem("rb-session", JSON.stringify(s));
  return { visitor, session: s.id, source: s.source };
}

function source() {
  const utm = new URLSearchParams(location.search).get("utm_source");
  const raw = utm || (document.referrer ? new URL(document.referrer).hostname : "");
  const host = raw.toLowerCase().replace(/^(www|l|lm|m)\./, "");
  if (!host || host === location.hostname.replace(/^www\./, "")) return "direct";
  const known = ["instagram", "facebook", "google", "whatsapp", "youtube"].find((k) => host.includes(k));
  return known ?? host.slice(0, 40);
}

export function track(type: EventType, data: { productId?: string; detail?: string } = {}) {
  if (typeof window === "undefined" || location.pathname.startsWith("/admin")) return;
  try {
    const body = JSON.stringify({
      ...ids(),
      type,
      path: location.pathname.startsWith("/order/") ? "/order" : location.pathname, // keep order ids out
      device: window.innerWidth < 768 ? "phone" : "computer",
      ...data,
    });
    // sendBeacon still delivers when the page is leaving for WhatsApp.
    if (!navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" })))
      fetch("/api/events", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch {}
}
