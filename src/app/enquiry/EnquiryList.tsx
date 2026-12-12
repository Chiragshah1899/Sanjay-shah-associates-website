"use client";

import Link from "next/link";
import { getProduct, displayCode } from "@/data";
import { enquiryStore, removeFromEnquiry, useEnquiry } from "@/lib/stores";

// Direction preview of the enquiry list. Phase 2 adds the send form
// (database + email, spam protection, country/page capture).
export function EnquiryList() {
  const items = useEnquiry();
  if (!items.length)
    return (
      <p className="mt-8 text-lg text-muted">
        Your enquiry is empty. <Link href="/products" className="underline">Browse products</Link> or the{" "}
        <Link href="/stain-library" className="underline">Stain Library</Link>.
      </p>
    );
  return (
    <ul className="mt-8 border-t-2 border-ink">
      {items.map((i) => {
        const p = getProduct(i.slug);
        if (!p) return null;
        return (
          <li key={i.slug} className="grid grid-cols-[6rem_1fr_auto] items-center gap-4 border-b border-line py-3 sm:grid-cols-[8rem_1fr_10rem_auto]">
            <span className="code">{displayCode(p)}</span>
            <Link href={`/products/${p.slug}`} className="hover:underline">{p.name}</Link>
            <label className="hidden text-sm sm:block">
              <span className="sr-only">Quantity for {p.name}</span>
              <input
                value={i.qty}
                placeholder="Quantity"
                onChange={(e) => enquiryStore.set((l) => l.map((x) => (x.slug === i.slug ? { ...x, qty: e.target.value } : x)))}
                className="min-h-9 w-full border border-line-strong bg-panel px-2"
              />
            </label>
            <button type="button" onClick={() => removeFromEnquiry(i.slug)} className="text-sm underline">
              Remove<span className="sr-only"> {p.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
