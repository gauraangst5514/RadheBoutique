"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { track } from "@/lib/track";

export interface WishItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image?: string | null;
}

/** Saved on the shopper's own phone; no login needed. */
export const useWishlist = create<{ items: WishItem[]; toggle: (item: WishItem) => void }>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => {
        const has = get().items.some((i) => i.productId === item.productId);
        track(has ? "wishlist_remove" : "wishlist_add", { productId: item.productId });
        set({ items: has ? get().items.filter((i) => i.productId !== item.productId) : [item, ...get().items] });
      },
    }),
    { name: "rb-wishlist-v1" },
  ),
);
