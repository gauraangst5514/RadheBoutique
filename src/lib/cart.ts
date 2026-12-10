"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CategorySlug } from "@/config/store";
import type { AppliedCoupon } from "@/lib/types";
import { track } from "@/lib/track";

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  variantName: string;
  category: CategorySlug;
  unitPrice: number; // display only; the server re-prices every order
  image?: string | null;
  qty: number;
  maxQty: number;
}

interface CartState {
  items: CartItem[];
  coupon: AppliedCoupon | null;
  setCoupon: (coupon: AppliedCoupon | null) => void;
  /** A code from a scanned voucher, applied as soon as the cart has something in it. */
  pendingCode: string | null;
  setPendingCode: (code: string | null) => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      coupon: null,
      setCoupon: (coupon) => set({ coupon }),
      pendingCode: null,
      setPendingCode: (pendingCode) => set({ pendingCode }),
      add: (item, qty = 1) => {
        track("cart_add", { productId: item.productId });
        set((s) => {
          const existing = s.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.variantId === item.variantId ? { ...i, ...item, qty: Math.min(item.maxQty, i.qty + qty) } : i,
              ),
            };
          }
          return { items: [...s.items, { ...item, qty: Math.min(item.maxQty, qty) }] };
        });
      },
      setQty: (variantId, qty) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.variantId === variantId ? { ...i, qty: Math.max(0, Math.min(i.maxQty, qty)) } : i))
            .filter((i) => i.qty > 0),
        })),
      remove: (variantId) =>
        set((s) => {
          const gone = s.items.find((i) => i.variantId === variantId);
          if (gone) track("cart_remove", { productId: gone.productId });
          return { items: s.items.filter((i) => i.variantId !== variantId) };
        }),
      clear: () => set({ items: [], coupon: null, pendingCode: null }),
    }),
    { name: "rb-cart-v1" },
  ),
);

export function cartCount(items: CartItem[]) {
  return items.reduce((s, i) => s + i.qty, 0);
}
