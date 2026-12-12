import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageStory } from "@/components/pagestory/PageStory";

export const metadata: Metadata = { title: "Message received", robots: { index: false } };

async function Ref({ searchParams }: { searchParams: PageProps<"/thank-you">["searchParams"] }) {
  const ref = (await searchParams).ref;
  return typeof ref === "string" ? <p className="mt-3">Reference <span className="code font-semibold">{ref}</span>.</p> : null;
}

export default function Page(props: PageProps<"/thank-you">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <h1 className="font-display text-4xl font-bold">Thank you. Your message has reached us.</h1>
      <Suspense>
        <Ref searchParams={props.searchParams} />
      </Suspense>
      <p className="mt-3 text-muted">We will reply to you by email.</p>
      <p className="mt-6"><Link href="/products" className="underline">Back to products</Link></p>
      <PageStory story="thanks" className="mt-8 h-64" />
    </div>
  );
}
