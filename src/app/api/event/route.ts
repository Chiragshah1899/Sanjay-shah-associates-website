import { headers } from "next/headers";
import { db } from "@/lib/server/db";

const ALLOWED = new Set(["enquiry-sent", "sample-request", "whatsapp", "download", "add-to-enquiry", "monitor-sent", "dealer-sent", "contact-sent"]);

/** Privacy-friendly event counter: no cookies, no IP stored, country only. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as { name?: string; path?: string; label?: string } | null;
  if (!b?.name || !ALLOWED.has(b.name)) return new Response(null, { status: 204 });
  const h = await headers();
  try {
    const q = await db();
    await q(`INSERT INTO events (name, path, label, country) VALUES ($1,$2,$3,$4)`, [
      b.name,
      String(b.path ?? "").slice(0, 300),
      String(b.label ?? "").slice(0, 200),
      h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "",
    ]);
  } catch (e) {
    console.error("[event]", e);
  }
  return new Response(null, { status: 204 });
}
