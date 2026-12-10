"use client";
import { imgProps } from "@/lib/img";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useWishlist } from "@/lib/wishlist";
import { rupees } from "@/lib/pricing";
import { WishButton } from "@/components/WishButton";

export default function WishlistPage() {
  const items = useWishlist((s) => s.items);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="min-h-[50vh]" />;
  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-6 md:px-6 md:pt-10">
      <h1 className="font-display m-0 mb-5 text-[44px] leading-none md:text-[64px]">WISHLIST</h1>
      {items.length === 0 ? (
        <p className="text-muted">
          Nothing saved yet. Tap the heart on anything you like. <Link href="/shop" className="font-bold">Go shopping</Link>
        </p>
      ) : (
        <ul className="m-0 grid list-none grid-cols-2 gap-3.5 p-0 md:grid-cols-4">
          {items.map((i) => (
            <li key={i.productId} className="flex flex-col gap-1.5">
              <div className="relative aspect-square overflow-hidden rounded-[18px] bg-[#F3E7DF]">
                <Link href={`/p/${i.slug}`} className="block size-full">
                  {i.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img {...imgProps(i.image, "(min-width: 768px) 25vw, 50vw")} alt={i.name} className="size-full object-cover" />
                  ) : (
                    <span className="placeholder-stripes block size-full" />
                  )}
                </Link>
                <WishButton item={i} className="absolute right-2 top-2" />
              </div>
              <Link href={`/p/${i.slug}`} className="text-sm font-bold leading-tight no-underline">{i.name}</Link>
              <span className="font-bold text-pink">{rupees(i.price)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
