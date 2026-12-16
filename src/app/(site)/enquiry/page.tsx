import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryWorkspace } from "./EnquiryList";
import { PageStory } from "@/components/pagestory/PageStory";
import { chapter } from "@/components/world/chapter";

export const metadata: Metadata = {
  title: "Your enquiry",
  description: "Review the products in your enquiry and send one request to Sanjay Shah & Associates.",
  robots: { index: false },
};

export default function EnquiryPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="font-display text-5xl font-bold tracking-tight">Your enquiry</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">Add quantities if you know them, then send everything as one request. We reply by email.</p>
        </div>
        <PageStory story="ambient" className="h-48 md:h-[240px] md:col-span-5" />
      </div>
      <div {...chapter("catalogue", [0.3, 1])} className="mt-10">
        <Suspense fallback={<p>Loading your list…</p>}>
          <EnquiryWorkspace />
        </Suspense>
      </div>
    </div>
  );
}
