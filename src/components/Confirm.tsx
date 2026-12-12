import Link from "next/link";

/**
 * Marks a fact the owner has not yet confirmed. On the preview site the tag is
 * visible; set NEXT_PUBLIC_SHOW_CONFIRM=0 in production to show a plain
 * "ask us" link instead. Every item is listed in docs/CONFIRM_WITH_OWNER.md.
 */
export function Confirm({ ask }: { ask?: string }) {
  if (process.env.NEXT_PUBLIC_SHOW_CONFIRM === "0")
    return (
      <Link href={`/enquiry${ask ? `?ask=${encodeURIComponent(ask)}` : ""}`} className="text-accent underline underline-offset-4">
        Ask us for this specification
      </Link>
    );
  return <span className="code inline-block border border-dashed border-current px-1.5 text-xs text-muted">[CONFIRM WITH OWNER]</span>;
}
