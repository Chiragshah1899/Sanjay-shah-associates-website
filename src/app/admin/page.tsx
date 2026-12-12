import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/server/db";

export const metadata = { title: "Enquiries admin", robots: { index: false, follow: false } };

async function Data() {
  await connection();
  const q = await db();
  const rows = await q(`SELECT ref, created_at, form, name, company, email, country, ip_country, page, email_status, items FROM enquiries ORDER BY created_at DESC LIMIT 200`);
  const events = await q(`SELECT name, count(*)::int AS n FROM events WHERE at > now() - interval '30 days' GROUP BY name ORDER BY n DESC`);
  return (
    <>
      <h2 className="mt-8 font-display text-xl font-semibold">Last 30 days</h2>
      <ul className="mt-2 flex flex-wrap gap-4 text-sm">
        {events.length === 0 && <li className="text-muted">No events yet.</li>}
        {events.map((e) => (
          <li key={String(e.name)} className="border border-line px-3 py-1">
            {String(e.name)} <span className="tnum font-semibold">{String(e.n)}</span>
          </li>
        ))}
      </ul>
      <h2 className="mt-8 font-display text-xl font-semibold">Enquiries ({rows.length})</h2>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className="text-muted">
            <tr className="border-b border-line">
              {["Ref", "Received", "Form", "Name", "Company", "Email", "Country", "Page", "Email", "Items"].map((h) => (
                <th key={h} className="py-2 pe-3 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.ref)} className="border-b border-line align-top">
                <td className="code py-2 pe-3">{String(r.ref)}</td>
                <td className="py-2 pe-3 tnum">{new Date(String(r.created_at)).toLocaleString("en-GB")}</td>
                <td className="py-2 pe-3">{String(r.form)}</td>
                <td className="py-2 pe-3">{String(r.name)}</td>
                <td className="py-2 pe-3">{String(r.company ?? "")}</td>
                <td className="py-2 pe-3"><a className="underline" href={`mailto:${r.email}`}>{String(r.email)}</a></td>
                <td className="py-2 pe-3">{String(r.country ?? "")}{r.ip_country ? ` (${r.ip_country})` : ""}</td>
                <td className="py-2 pe-3">{String(r.page ?? "")}</td>
                <td className="py-2 pe-3">{String(r.email_status)}</td>
                <td className="py-2 pe-3">{Array.isArray(r.items) ? r.items.length : 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function Admin() {
  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10">
      <h1 className="font-display text-3xl font-semibold">Enquiries</h1>
      <p className="mt-2">
        <a className="font-semibold underline" href="/api/admin/enquiries.csv">Download all as CSV</a> (opens in Excel or Google Sheets; importable into Zoho CRM).
      </p>
      <Suspense fallback={<p className="mt-8">Loading…</p>}>
        <Data />
      </Suspense>
    </div>
  );
}
