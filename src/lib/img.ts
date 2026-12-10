/**
 * Resized copies of product photos through Next's image optimiser (WebP/AVIF, sized to the screen).
 * Full-size photos are up to 400 KB; a grid tile on a phone needs about a tenth of that.
 * Only our own files, Supabase Storage and the supplier CDN are resized; anything else (blob:, data:) is left alone.
 */
const WIDTHS = [256, 384, 640, 828, 1080, 1200];
const OK = /^(\/(?!api\/)|https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/|https:\/\/cdn\.shopify\.com\/)/;

const opt = (url: string, w: number) => `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;

/** src/srcSet/sizes props for an <img>. `sizes` is how wide the picture shows, e.g. "50vw". */
export function imgProps(url: string, sizes = "(min-width: 768px) 25vw, 50vw", maxWidth = 1200) {
  if (!url || !OK.test(url) || process.env.NEXT_PUBLIC_RAW_IMAGES === "1") return { src: url };
  const ws = WIDTHS.filter((w) => w <= maxWidth);
  return { src: opt(url, ws[ws.length - 1]), srcSet: ws.map((w) => `${opt(url, w)} ${w}w`).join(", "), sizes };
}
