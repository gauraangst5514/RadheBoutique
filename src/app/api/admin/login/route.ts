import { NextResponse } from "next/server";
import { checkPassword, startSession } from "@/lib/auth";
import { clientKey, locked, recordFail } from "@/lib/login-guard";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: "" }));
  const key = clientKey(req);
  // Checked before the password, so a locked-out guesser learns nothing.
  if (await locked(key)) return NextResponse.json({ error: "Too many wrong tries. Wait 15 minutes." }, { status: 429 });
  if (!checkPassword(String(password ?? ""))) {
    await recordFail(key);
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }
  await startSession();
  return NextResponse.json({ ok: true });
}
