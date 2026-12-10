import { liveCategories } from "@/lib/live-categories";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { VoucherCatcher } from "@/components/VoucherCatcher";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const menu = await liveCategories();
  return (
    <>
      <Header categories={menu} />
      <main>{children}</main>
      <Footer categories={menu} />
      <RevealOnScroll />
      <VoucherCatcher />
    </>
  );
}
