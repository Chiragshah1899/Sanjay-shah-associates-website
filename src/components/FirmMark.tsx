import type { FirmId } from "@/lib/site";

/** A small swatch in the firm's colour: indigo for SSA, turmeric for TFI. */
export function FirmMark({ firm, className = "h-2.5 w-2.5" }: { firm: FirmId; className?: string }) {
  return <span aria-hidden className={`inline-block shrink-0 ${className}`} style={{ background: firm === "ssa" ? "var(--ssa)" : "var(--tfi-mark)" }} />;
}
