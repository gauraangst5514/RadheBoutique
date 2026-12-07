"use client";
import { useCallback, useEffect, useRef } from "react";
import type { ProductImage } from "@/lib/types";
import { CloseIcon } from "@/components/icons";

/**
 * Full-screen photo viewer. Close with the cross, the Esc key, or a click on the dark backdrop.
 * With more than one photo it also has arrows (and ← → keys) to flip through them.
 */
export function ImageViewer({
  images,
  index,
  alt,
  onIndex,
  onClose,
}: {
  images: ProductImage[];
  index: number;
  alt: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const many = images.length > 1;
  const image = images[index];

  const step = useCallback(
    (d: number) => onIndex((index + d + images.length) % images.length),
    [index, images.length, onIndex],
  );

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // no page scroll behind the viewer
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (many && e.key === "ArrowLeft") step(-1);
      else if (many && e.key === "ArrowRight") step(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step, many]);

  if (!image) return null;

  const arrow =
    "absolute top-1/2 z-10 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-3xl font-bold leading-none text-white backdrop-blur hover:bg-white/30";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${alt} photo`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (!many || touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      }}
    >
      <button
        ref={closeRef}
        aria-label="Close photo"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute right-4 top-4 z-10 flex size-12 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-ink shadow-lg"
      >
        <CloseIcon size={24} />
      </button>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={image.alt ?? alt}
        onClick={(e) => e.stopPropagation()}
        className={`max-h-[92vh] max-w-[96vw] select-none object-contain ${image.kind === "cutout" ? "rounded-3xl bg-blush p-6" : ""}`}
        draggable={false}
      />

      {many && (
        <>
          <button aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }} className={`${arrow} left-3 md:left-6`}>‹</button>
          <button aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }} className={`${arrow} right-3 md:right-6`}>›</button>
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-3 py-1 text-sm font-bold text-white">
            {index + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
}
