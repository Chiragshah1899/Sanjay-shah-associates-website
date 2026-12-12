import type { Metadata } from "next";
import { EnquiryList } from "./EnquiryList";

export const metadata: Metadata = {
  title: "Your enquiry",
  description: "Review the products in your enquiry and send one request to Sanjay Shah & Associates.",
  robots: { index: false },
};

export default function EnquiryPage() {
  return (
    <div className="mx-auto max-w-[1000px] px-4 pt-10 sm:px-6">
      <h1 className="font-display text-5xl font-bold tracking-tight">Your enquiry</h1>
      <EnquiryList />
      <p className="mt-10 border border-dashed border-line-strong p-5 text-sm text-muted">
        Direction preview. The send form (name, company, email, country, application, message) is built in the next phase,
        with database storage and email to the team.
      </p>
    </div>
  );
}
