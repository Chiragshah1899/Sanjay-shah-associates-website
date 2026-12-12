import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { getProduct, productTitle } from "@/data";
import { db } from "./db";
import { ENQUIRY_TO, sendMail } from "./mail";

export const FORMS = ["enquiry", "samples", "contact", "dealer", "monitor", "custom-stain", "brochure"] as const;
export type FormKind = (typeof FORMS)[number];

const FORM_LABEL: Record<FormKind, string> = {
  enquiry: "Product enquiry",
  samples: "Sample request",
  contact: "Contact message",
  dealer: "Dealer application",
  monitor: "Custom stain monitor",
  "custom-stain": "Custom stain request",
  brochure: "Brochure download (email left)",
};

const str = (max: number) => z.string().trim().max(max);

export const Submission = z
  .object({
    form: z.enum(FORMS),
    name: str(120).min(2, "Please enter your name."),
    email: z.string().trim().max(200).email("Please enter a valid email address."),
    company: str(160).optional().default(""),
    phone: str(40).optional().default(""),
    country: str(80).optional().default(""),
    application: str(80).optional().default(""),
    message: str(5000).optional().default(""),
    items: z
      .array(z.object({ slug: str(80), qty: str(60).optional().default("") }))
      .max(200)
      .optional()
      .default([]),
    extra: z.record(z.string(), z.unknown()).optional().default({}),
    page: str(300).optional().default(""),
    referrer: str(500).optional().default(""),
    // spam traps
    website: z.string().optional().default(""),
    elapsed: z.coerce.number().optional().default(0),
  })
  .superRefine((v, ctx) => {
    if (v.form !== "brochure" && !v.country) ctx.addIssue({ code: "custom", path: ["country"], message: "Please choose your country." });
    if (v.form === "dealer" && !v.company) ctx.addIssue({ code: "custom", path: ["company"], message: "Please enter your company name." });
    if ((v.form === "contact" || v.form === "custom-stain") && v.message.length < 5)
      ctx.addIssue({ code: "custom", path: ["message"], message: "Please write a short message." });
  });

export type SubmissionInput = z.input<typeof Submission>;
export type Result =
  | { ok: true; ref: string; stored: boolean; emailed: boolean }
  | { ok: false; error: string; fields?: Record<string, string>; spam?: boolean };

const ipHash = (ip: string) =>
  createHash("sha256").update(`${process.env.IP_SALT ?? "ssa-salt"}:${ip}`).digest("hex").slice(0, 24);

function looksLikeSpam(v: z.infer<typeof Submission>): string | null {
  if (v.website) return "honeypot";
  if (v.elapsed > 0 && v.elapsed < 2500) return "too-fast";
  const links = (v.message.match(/https?:\/\//g) ?? []).length;
  if (links > 3) return "links";
  if (/\b(viagra|casino|crypto airdrop|seo services|backlinks)\b/i.test(v.message)) return "keywords";
  return null;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function buildEmail(ref: string, v: z.infer<typeof Submission>, ipCountry: string) {
  const lines: [string, string][] = [
    ["Reference", ref],
    ["Form", FORM_LABEL[v.form]],
    ["Name", v.name],
    ["Company", v.company],
    ["Email", v.email],
    ["Phone", v.phone],
    ["Country (stated)", v.country],
    ["Country (from network)", ipCountry],
    ["Application", v.application],
    ["Sent from page", v.page],
  ];
  const items = v.items.map((i) => {
    const p = getProduct(i.slug);
    return `${p ? productTitle(p) : i.slug}${i.qty ? ` — qty: ${i.qty}` : ""}`;
  });
  const extra = Object.entries(v.extra).map(([k, val]) => [k, typeof val === "string" ? val : JSON.stringify(val, null, 1)] as [string, string]);
  const text = [
    ...lines.filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`),
    items.length ? `\nProducts:\n${items.map((i) => `- ${i}`).join("\n")}` : "",
    extra.length ? `\nDetails:\n${extra.map(([k, x]) => `${k}: ${x}`).join("\n")}` : "",
    v.message ? `\nMessage:\n${v.message}` : "",
    `\nReply to this email to answer ${v.name} directly.`,
  ].join("\n");
  const row = (k: string, x: string) => `<tr><td style="padding:4px 12px 4px 0;color:#555">${esc(k)}</td><td style="padding:4px 0">${esc(x)}</td></tr>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1a222b">
<h2 style="margin:0 0 12px">${esc(FORM_LABEL[v.form])} from ${esc(v.name)}${v.company ? `, ${esc(v.company)}` : ""}</h2>
<table>${lines.filter(([, x]) => x).map(([k, x]) => row(k, x)).join("")}</table>
${items.length ? `<h3>Products</h3><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
${extra.length ? `<h3>Details</h3><table>${extra.map(([k, x]) => row(k, x)).join("")}</table>` : ""}
${v.message ? `<h3>Message</h3><p style="white-space:pre-wrap">${esc(v.message)}</p>` : ""}
<p style="color:#555">Reply to this email to answer ${esc(v.name)} directly.</p></div>`;
  const subject = `[${FORM_LABEL[v.form]}] ${v.name}${v.company ? ` (${v.company})` : ""}${v.country ? `, ${v.country}` : ""} — ${ref}`;
  return { subject, text, html };
}

export async function handleSubmission(input: unknown, meta: { ip: string; ipCountry: string; userAgent: string }): Promise<Result> {
  const parsed = Submission.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Please check the highlighted fields.", fields };
  }
  const v = parsed.data;
  const ref = `SSA-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${randomBytes(3).toString("hex").toUpperCase()}`;

  const spam = looksLikeSpam(v);
  // Pretend success to bots, store nothing.
  if (spam) return { ok: true, ref, stored: false, emailed: false };

  let q: Awaited<ReturnType<typeof db>> | null = null;
  let stored = false;
  try {
    q = await db();
    const h = ipHash(meta.ip);
    const [{ n }] = (await q(`SELECT count(*)::int AS n FROM submit_log WHERE ip_hash = $1 AND at > now() - interval '10 minutes'`, [h])) as { n: number }[];
    if (n >= Number(process.env.RATE_LIMIT ?? 6)) {
      return { ok: false, error: "Too many messages from your connection in a short time. Please wait a few minutes or write to us by email." };
    }
    await q(`INSERT INTO submit_log (ip_hash) VALUES ($1)`, [h]);
    await q(`DELETE FROM submit_log WHERE at < now() - interval '1 day'`);
    await q(
      `INSERT INTO enquiries (ref, form, name, company, email, phone, country, application, message, items, extra, page, referrer, ip_country, user_agent)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [ref, v.form, v.name, v.company, v.email, v.phone, v.country, v.application, v.message, JSON.stringify(v.items), JSON.stringify(v.extra), v.page, v.referrer, meta.ipCountry, meta.userAgent.slice(0, 300)],
    );
    stored = true;
  } catch (e) {
    console.error("[enquiry] database error", e);
  }

  const mail = await sendMail({ to: ENQUIRY_TO, replyTo: v.email, ...buildEmail(ref, v, meta.ipCountry) });
  const emailed = mail.status !== "failed";
  if (!emailed) console.error("[enquiry] email error", mail.error);

  let crm: string | null = null;
  if (process.env.CRM_WEBHOOK_URL) {
    try {
      const r = await fetch(process.env.CRM_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref, ...v, website: undefined, elapsed: undefined, ipCountry: meta.ipCountry }),
      });
      crm = r.ok ? "sent" : `failed ${r.status}`;
    } catch (e) {
      crm = `failed ${e instanceof Error ? e.message : ""}`;
    }
  }

  if (stored && q) {
    await q(`UPDATE enquiries SET email_status = $2, email_error = $3, crm_status = $4 WHERE ref = $1`, [
      ref,
      mail.status === "failed" ? "failed" : `${mail.status}:${mail.via}`,
      mail.error ?? null,
      crm,
    ]).catch(() => {});
  }

  if (!stored && !emailed) {
    return { ok: false, error: "We could not send your message just now. Nothing you typed has been lost. Please try again, or write to us by email or WhatsApp." };
  }
  return { ok: true, ref, stored, emailed };
}
