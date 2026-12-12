import Image from "next/image";
import type { Product } from "@/data";
import { pinkedClip, hash } from "@/lib/pinked";

const CLIP = pinkedClip(16, 2.2);
const CLIP_FINE = pinkedClip(28, 1.2);

/**
 * A fabric swatch with pinked edges. Uses the real photo when we have one,
 * otherwise an illustrated swatch in the product's tint with a weave texture.
 * Illustrations are labelled so nobody mistakes them for a photo.
 */
export function Swatch({
  product,
  size = "md",
  showPhoto = true,
  className = "",
  priority = false,
}: {
  product: Product;
  size?: "sm" | "md" | "lg";
  showPhoto?: boolean;
  className?: string;
  priority?: boolean;
}) {
  const clip = size === "lg" ? CLIP_FINE : CLIP;
  if (showPhoto && product.photo) {
    return (
      <div className={`relative aspect-square overflow-hidden ${className}`} style={{ clipPath: clip }}>
        <Image
          src={product.photo}
          alt={`Photograph of ${product.name}${product.code ? ` (${product.code})` : ""} swatch`}
          fill
          sizes={size === "lg" ? "(min-width: 1024px) 40vw, 90vw" : "200px"}
          className="object-cover scale-[1.55]"
          priority={priority}
        />
      </div>
    );
  }
  const isWhite = !product.stainType && (product.state === "RFD" || !product.state);
  const seed = hash(product.slug);
  const rot = ((seed % 7) - 3) * 0.35;
  const id = `w${seed.toString(36)}`;
  return (
    <div
      role="img"
      aria-label={`Illustration of ${product.name} swatch`}
      className={`relative aspect-square ${className}`}
      style={{ transform: `rotate(${rot}deg)` }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ clipPath: clip }} aria-hidden>
        <defs>
          <pattern id={`${id}p`} width="2.2" height="2.2" patternUnits="userSpaceOnUse">
            <rect width="2.2" height="1.1" fill="#000" opacity="0.06" />
            <rect width="1.1" height="2.2" fill="#fff" opacity="0.08" />
          </pattern>
          <radialGradient id={`${id}g`} cx="35%" cy="30%" r="85%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="1" stopColor="#000" stopOpacity="0.10" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill={isWhite ? "var(--fabric)" : product.tint ?? "var(--fabric)"} />
        <rect width="100" height="100" fill={`url(#${id}p)`} />
        <rect width="100" height="100" fill={`url(#${id}g)`} />
      </svg>
    </div>
  );
}
