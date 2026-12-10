import QRCode from "qrcode";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { store } from "@/config/store";
import { displayCode, rupees } from "@/lib/pricing";
import { PrintButton } from "./PrintButton";

export const dynamic = "force-dynamic";

const fmtDate = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** A4 sheet of cut-out vouchers: 10 per page, each with its own code and a QR that opens the site with the code added. */
export default async function PrintVouchers({ params }: { params: Promise<{ batch: string }> }) {
  await requireAdminPage();
  const { batch } = await params;
  const codes = (await db.listCoupons()).filter((c) => c.batch === batch).sort((a, z) => a.code.localeCompare(z.code));
  if (!codes.length) notFound();
  const uses = await db.couponUseCounts();
  const unused = codes.filter((c) => !uses[c.code]);
  const qrs = await Promise.all(
    unused.map((c) => QRCode.toString(`${store.siteUrl}/?voucher=${c.code}`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#2a0a18", light: "#0000" } })),
  );
  const first = codes[0];
  const headline = first.kind === "gift" ? "FREE GIFT" : `${rupees(first.value)} OFF`;
  const line = first.kind === "gift" ? `${first.gift} free with your order${first.minOrder ? ` of ${rupees(first.minOrder)}+` : ""}` : first.minOrder ? `on orders of ${rupees(first.minOrder)} or more` : "on your next order";

  return (
    <div className="flex flex-col gap-4">
      <style>{`
        @page { size: A4; margin: 8mm; }
        @media print {
          html, body { background: #fff !important; }
          .voucher-sheet { gap: 0 !important; }
        }
        .voucher { -webkit-print-color-adjust: exact; print-color-adjust: exact; break-inside: avoid; }
      `}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-col">
          <Link href="/admin/coupons#vouchers" className="text-sm font-bold">← Offers</Link>
          <h1 className="font-display m-0 text-[36px] leading-none">PRINT VOUCHERS</h1>
          <span className="text-sm text-muted">
            {unused.length} unused of {codes.length}. Print on A4 at 100% scale, then cut along the dashed lines. Used codes are left out.
          </span>
        </div>
        <PrintButton />
      </div>

      <div className="voucher-sheet mx-auto grid w-[194mm] max-w-full grid-cols-2 gap-2 print:w-[194mm]">
        {unused.map((c, i) => (
          <div key={c.code} className="voucher flex h-[55mm] overflow-hidden border border-dashed border-[#B98A9A] bg-[#FFF7F2]">
            <div className="flex w-[17mm] shrink-0 flex-col items-center justify-between bg-[#6B1026] py-[3mm]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-400.png" alt="" className="size-[12mm] rounded-full" />
              <span className="font-display text-[9pt] tracking-[0.12em] text-[#E9B949] [writing-mode:vertical-rl] rotate-180">RADHE BOUTIQUE</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between px-[3.5mm] py-[3mm]">
              <div className="flex flex-col">
                <span className="font-serif-italic text-[9pt] text-[#C81E63]">A little thank-you</span>
                <span className="font-display text-[24pt] leading-[0.95] text-[#6B1026]">{headline}</span>
                <span className="mt-[1mm] text-[7.5pt] font-bold leading-tight text-[#2A0A18]">{line}</span>
              </div>
              <span className="self-start rounded-[2mm] border-[0.4mm] border-[#2A0A18] bg-white px-[2mm] py-[1mm] font-mono text-[11.5pt] font-bold tracking-[0.06em] text-[#2A0A18]">
                {displayCode(c.code)}
              </span>
              <span className="text-[6.5pt] leading-tight text-[#6E4A58]">
                Use once at radheboutique.in{c.expiresOn ? ` · till ${fmtDate(c.expiresOn)}` : ""}
              </span>
            </div>
            <div className="flex w-[26mm] shrink-0 flex-col items-center justify-center gap-[1.5mm] pr-[3mm]">
              <div className="size-[22mm]" dangerouslySetInnerHTML={{ __html: qrs[i] }} />
              <span className="text-center text-[6.5pt] font-bold leading-tight text-[#2A0A18]">Scan to shop.<br />Code adds itself.</span>
            </div>
          </div>
        ))}
      </div>
      {!unused.length && <p className="text-muted print:hidden">Every code in this batch has been used.</p>}
    </div>
  );
}
