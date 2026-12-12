"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Swatch } from "@/components/Swatch";
import { displayCode, getProduct, productTitle } from "@/data";
import { addToEnquiry, enquiryStore, removeFromEnquiry, useEnquiry } from "@/lib/stores";

export function EnquiryWorkspace() {
  const sp = useSearchParams();
  const items = useEnquiry();
  const add = sp.get("add");
  const ask = sp.get("ask");
  const samples = sp.get("type") === "samples";
  const [sentRef, setSentRef] = useState<string | null>(null);

  useEffect(() => {
    if (add && getProduct(add)) addToEnquiry(add);
  }, [add]);

  const askProduct = add ? getProduct(add) : undefined;
  const initialMessage = ask
    ? `Please send the ${ask}${askProduct ? ` for ${productTitle(askProduct)}` : ""}.`
    : samples
      ? "I would like samples of the products listed above."
      : "";

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <section aria-labelledby="list-h" className="lg:col-span-5">
        <h2 id="list-h" className="font-display text-2xl font-semibold">
          Products <span className="tnum text-muted">({items.length})</span>
        </h2>
        {items.length === 0 ? (
          <p className="mt-4 text-muted">
            No products yet. You can still send a general question, or add products from the{" "}
            <Link href="/products" className="underline">catalogue</Link> and the <Link href="/stain-library" className="underline">Stain Library</Link>.
          </p>
        ) : (
          <ul className="mt-4 border-t-2 border-ink">
            {items.map((i) => {
              const p = getProduct(i.slug);
              if (!p) return null;
              return (
                <li key={i.slug} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-4">
                  <Swatch product={p} size="sm" />
                  <div>
                    <p className="code text-sm text-muted">{displayCode(p)}</p>
                    <Link href={`/products/${p.slug}`} className="font-semibold hover:underline">{p.name}</Link>
                    <div className="mt-2 flex flex-wrap items-end gap-3">
                      <label className="text-sm">
                        <span className="block text-muted">Quantity or size</span>
                        <input
                          value={i.qty}
                          placeholder="e.g. 5 m, 50 swatches"
                          disabled={!!sentRef}
                          onChange={(e) => enquiryStore.set((l) => l.map((x) => (x.slug === i.slug ? { ...x, qty: e.target.value } : x)))}
                          className="mt-1 min-h-10 w-48 border border-line-strong bg-panel px-2"
                        />
                      </label>
                      {!sentRef && (
                        <button type="button" onClick={() => removeFromEnquiry(i.slug)} className="min-h-10 text-sm underline">
                          Remove<span className="sr-only"> {p.name}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section aria-labelledby="form-h" className="lg:col-span-7">
        <h2 id="form-h" className="font-display text-2xl font-semibold">{samples ? "Request samples" : "Your details"}</h2>
        <p className="mt-2 mb-6 text-muted">Only what we need to reply. No account, no payment.</p>
        <EnquiryForm
          form={samples ? "samples" : "enquiry"}
          items={items.map(({ slug, qty }) => ({ slug, qty }))}
          initialMessage={initialMessage}
          submitLabel={samples ? "Request samples" : items.length ? `Send enquiry (${items.length} product${items.length === 1 ? "" : "s"})` : "Send enquiry"}
          event={samples ? "sample-request" : "enquiry-sent"}
          onSent={(ref) => {
            setSentRef(ref);
            enquiryStore.set([]);
          }}
        />
      </section>
    </div>
  );
}
