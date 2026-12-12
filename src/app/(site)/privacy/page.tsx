import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What personal data the Sanjay Shah & Associates website collects, why, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <article className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_p]:mt-3 [&_li]:mt-1 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-5">
      <h1 className="font-display text-5xl font-bold tracking-tight">Privacy policy</h1>
      <p className="text-muted">Last updated: December 2026. <span className="code text-xs">[CONFIRM WITH OWNER: legal review]</span></p>
      <h2>Who we are</h2>
      <p>Sanjay Shah &amp; Associates, Plot No. A1/47, 100 Shed Area, Degam Road, GIDC, Vapi, Gujarat 396195, India. Contact: karan@sanjayshahassociates.com.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>When you send a form:</strong> the details you type (name, email, company, phone, country, your work, message and products), the page you sent it from, and the country your connection comes from.</li>
        <li><strong>To stop spam:</strong> a one-way scrambled form of your network address, kept for one day.</li>
        <li><strong>Usage counts:</strong> how often buttons such as WhatsApp, downloads and enquiries are used, with the page and country. No cookies, no tracking across sites, nothing that identifies you.</li>
        <li><strong>In your browser only:</strong> your enquiry list, light-source setting and contact details you typed, so you do not have to type them again. These never leave your device unless you send a form.</li>
      </ul>
      <h2>Why</h2>
      <p>Only to answer your enquiry and to send samples, quotations and the information you asked for. We do not sell or rent your details.</p>
      <h2>Who else sees it</h2>
      <p>Our hosting, database and email providers process the data on our behalf. If we connect a customer-relationship system (such as Zoho CRM), enquiries are stored there too.</p>
      <h2>How long</h2>
      <p>Enquiries are kept while we have a business relationship with you, and deleted on request. <span className="code text-xs">[CONFIRM WITH OWNER: retention period]</span></p>
      <h2>Your rights</h2>
      <p>Write to karan@sanjayshahassociates.com to see, correct or delete the data we hold about you.</p>
    </article>
  );
}
