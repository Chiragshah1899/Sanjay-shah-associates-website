import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryWorkspace } from "./EnquiryList";

export const metadata: Metadata = {
  title: "Your enquiry",
  description: "Review the products in your enquiry and send one request to Sanjay Shah & Associates.",
  robots: { index: false },
};

export default function EnquiryPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <h1 className="font-display text-5xl font-bold tracking-tight">Your enquiry</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">Add quantities if you know them, then send everything as one request. We reply by email.</p>
      <div className="mt-10">
        <Suspense fallback={<p>Loading your list…</p>}>
          <EnquiryWorkspace />
        </Suspense>
      </div>
    </div>
  );
}
