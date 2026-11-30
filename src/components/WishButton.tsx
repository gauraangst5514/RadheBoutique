"use client";
import { useEffect, useState } from "react";
import { useWishlist, type WishItem } from "@/lib/wishlist";
import { HeartIcon } from "@/components/icons";

export function WishButton({ item, className = "" }: { item: WishItem; className?: string }) {
  const saved = useWishlist((s) => s.items.some((i) => i.productId === item.productId));
  const toggle = useWishlist((s) => s.toggle);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const on = mounted && saved;
  return (
    <button
      type="button"
      aria-label={on ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
      aria-pressed={on}
      onClick={() => toggle(item)}
      className={`flex size-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/90 ${on ? "text-pink" : "text-ink"} ${className}`}
    >
      <HeartIcon filled={on} />
    </button>
  );
}
