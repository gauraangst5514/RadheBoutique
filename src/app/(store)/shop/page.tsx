import { db } from "@/lib/db";
import { store } from "@/config/store";
import { ShopGrid } from "./ShopGrid";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Shop all jewellery",
  description: `All of Radhe Boutique's jewellery in one place: Korean earrings, temple jewellery, rings and necklace sets. Order on WhatsApp, flat ₹${store.shipping.flatFee} shipping.`,
  alternates: { canonical: "/shop" },
};

export default async function ShopAll() {
  const products = await db.listProducts();
  return <ShopGrid title="Everything" products={products} />;
}
