import type { ProductImage } from "@/lib/types";

/** Browser-side calls for admin photo uploads. */
export async function uploadPhoto(blob: Blob): Promise<ProductImage[]> {
  const fd = new FormData();
  fd.append("photo", new File([blob], "photo.jpg", { type: "image/jpeg" }));
  const r = await fetch("/api/admin/photos", { method: "POST", body: fd });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error);
  return d.images;
}

/** Deletes uploads that no product uses. Best effort: a failure only leaves a spare file behind. */
export function deleteUploads(images: ProductImage[]) {
  if (!images.length) return;
  fetch("/api/admin/photos", {
    method: "DELETE",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ urls: images.map((i) => i.url) }),
    keepalive: true,
  }).catch(() => {});
}
