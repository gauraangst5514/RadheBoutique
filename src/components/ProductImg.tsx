import type { Product, ProductImage } from "@/lib/types";
import { imgProps } from "@/lib/img";

/** The cover is the first image. New products put the cut-out first; the admin can change the order. */
export function pickImage(p: Pick<Product, "images">): ProductImage | null {
  return p.images[0] ?? null;
}

export function ProductImg({ p, img, className = "", sizes, eager }: { p: Pick<Product, "images" | "name">; img?: ProductImage | null; className?: string; sizes?: string; eager?: boolean }) {
  const image = img === undefined ? pickImage(p) : img;
  if (!image) {
    return (
      <div className={`placeholder-stripes flex items-center justify-center p-3 text-center text-sm font-bold text-[#3B1406] ${className}`}>
        Photo coming soon
      </div>
    );
  }
  if (image.kind === "cutout") {
    return (
      <div className={`flex items-center justify-center bg-blush ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imgProps(image.url, sizes)} alt={image.alt ?? p.name} className="size-[86%] object-contain drop-shadow-[0_18px_18px_rgba(90,15,46,.25)]" loading={eager ? "eager" : "lazy"} decoding="async" />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...imgProps(image.url, sizes)} alt={image.alt ?? p.name} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
