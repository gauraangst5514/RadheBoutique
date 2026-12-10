import { requireAdminPage } from "@/lib/auth";
import { telegramReady } from "@/lib/notify";
import { AlertsSetup } from "./AlertsSetup";

export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  await requireAdminPage();
  const hasToken = !!process.env.TELEGRAM_BOT_TOKEN;
  const ids = (process.env.TELEGRAM_CHAT_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-4">
      <h1 className="font-display m-0 text-[40px] leading-none">ORDER ALERTS</h1>
      <p className={`m-0 rounded-2xl p-3.5 font-bold ${telegramReady() ? "bg-[#E4F2EB] text-ok" : "bg-[#FDEBD9] text-[#7A3A06]"}`}>
        {telegramReady() ? `On: every new order is sent to ${ids.length} phone${ids.length === 1 ? "" : "s"} on Telegram.` : "Off: set it up below so new orders reach your phone."}
      </p>
      <ol className="m-0 flex flex-col gap-2.5 rounded-2xl border border-line bg-paper p-4 pl-9 text-[15px] leading-snug">
        <li className={hasToken ? "text-muted line-through" : ""}>In Telegram, open <b>@BotFather</b>, send <code>/newbot</code>, and give it a name (e.g. Radhe Orders). Copy the token it gives you.</li>
        <li className={hasToken ? "text-muted line-through" : ""}>In Vercel → radhe-boutique → Settings → Environment Variables, add <code>TELEGRAM_BOT_TOKEN</code> with that token, then redeploy.</li>
        <li>Everyone who wants alerts opens the new bot in Telegram and presses <b>Start</b>.</li>
        <li>Press <b>Find chat IDs</b> below and copy the numbers into <code>TELEGRAM_CHAT_IDS</code> in Vercel, separated by commas. Redeploy.</li>
        <li>Press <b>Send test alert</b>.</li>
      </ol>
      <AlertsSetup />
    </div>
  );
}
