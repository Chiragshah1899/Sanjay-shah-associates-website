import { db } from "@/lib/server/db";

// Protected by src/proxy.ts (ADMIN_PASSWORD).
const COLS = ["ref", "created_at", "form", "name", "company", "email", "phone", "country", "ip_country", "application", "message", "items", "extra", "page", "referrer", "email_status", "crm_status"];
const cell = (v: unknown) => {
  const s = v == null ? "" : typeof v === "object" && !(v instanceof Date) ? JSON.stringify(v) : v instanceof Date ? v.toISOString() : String(v);
  // Quote, and neutralise spreadsheet formulas.
  return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};

export async function GET() {
  const q = await db();
  const rows = await q(`SELECT ${COLS.join(",")} FROM enquiries ORDER BY created_at DESC`);
  const csv = [COLS.join(","), ...rows.map((r) => COLS.map((c) => cell(r[c])).join(","))].join("\r\n");
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
