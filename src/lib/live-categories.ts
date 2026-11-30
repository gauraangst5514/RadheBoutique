import "server-only";
import { unstable_cache } from "next/cache";
import { categories } from "@/config/store";
import { db } from "@/lib/db";

const slugsWithProducts = unstable_cache(async () => [...new Set((await db.listProducts()).map((p) => p.category))], ["live-categories"], { revalidate: 60 });

/** Categories that have something to sell, for the menus. Shows all of them if that can't be worked out. */
export async function liveCategories() {
  const slugs = await slugsWithProducts().catch(() => null);
  const live = categories.filter((c) => slugs?.includes(c.slug));
  return live.length ? live : categories;
}
