import type { ImageLoaderProps } from "next/image";
import responsiveImages from "./responsive-images.json";

const variants = responsiveImages as Record<string, Record<string, string>>;

export function getResponsiveImageUrl(src: string, width: number): string {
  const widths = variants[src];
  if (!widths) return src;

  const exact = widths[String(width)];
  if (exact) return exact;

  const available = Object.keys(widths).map(Number).sort((a, b) => a - b);
  const selected = available.find((candidate) => candidate >= width) ?? available.at(-1);
  return selected === undefined ? src : widths[String(selected)] ?? src;
}

/**
 * Resolve an image to a prebuilt static AVIF variant. The returned URL points
 * directly at /responsive, so the request never enters /_next/image.
 */
export default function imageLoader({ src, width }: ImageLoaderProps): string {
  const resolved = getResponsiveImageUrl(src, width);
  // a space inside a srcset URL ends the URL, so file names with spaces must be escaped
  const url = resolved.replace(/ /g, "%20");
  // When the original file is served (no prebuilt variants yet, or the original
  // is itself the variant for this width), tag it with the
  // width so next/image doesn't warn that the loader ignores width; the static
  // file server ignores the query.
  if (resolved === src) {
    return `${url}${url.includes("?") ? "&" : "?"}w=${width}`;
  }
  return url;
}
