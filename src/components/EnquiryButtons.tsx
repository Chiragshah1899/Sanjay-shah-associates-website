"use client";

import Link from "next/link";
import { useEffect } from "react";
import { addToEnquiry, removeFromEnquiry, setWhatsAppContext, useEnquiry } from "@/lib/stores";

export function AddToEnquiry({ slug, label, compact = false }: { slug: string; label: string; compact?: boolean }) {
  const items = useEnquiry();
  const added = items.some((i) => i.slug === slug);
  if (compact)
    return (
      <button
        type="button"
        onClick={() => (added ? removeFromEnquiry(slug) : addToEnquiry(slug))}
        aria-pressed={added}
        className={`min-h-9 border px-2.5 text-xs font-semibold ${added ? "border-accent bg-accent text-accent-ink" : "border-line-strong hover:border-ink"}`}
      >
        {added ? "In enquiry ✓" : "+ Enquiry"}
        <span className="sr-only"> {label}</span>
      </button>
    );
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => addToEnquiry(slug)}
        disabled={added}
        data-track="add-to-enquiry"
        className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink disabled:opacity-100"
      >
        {added ? "Added to enquiry ✓" : "Add to enquiry"}
      </button>
      <p role="status" aria-live="polite" className="text-sm">
        {added && (
          <>
            {label} is in your enquiry.{" "}
            <Link href="/enquiry" className="font-semibold underline">
              Review and send ({items.length})
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

/** Tells the floating WhatsApp button which product is on screen. */
export function WhatsAppContext({ name }: { name: string }) {
  useEffect(() => {
    setWhatsAppContext(name);
    return () => setWhatsAppContext(null);
  }, [name]);
  return null;
}
