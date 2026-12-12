import "server-only";
import { mkdir, writeFile } from "node:fs/promises";

export type Mail = { to: string[]; replyTo?: string; subject: string; text: string; html: string };
export type MailResult = { status: "sent" | "outbox" | "failed"; via: string; error?: string };

export const ENQUIRY_TO = (process.env.ENQUIRY_TO ?? "karan@sanjayshahassociates.com,sanjay@sanjayshahassociates.com")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const FROM = process.env.MAIL_FROM ?? "Website enquiries <website@sanjayshahassociates.com>";

/**
 * Sends via Resend (RESEND_API_KEY), else any SMTP server (SMTP_HOST…, e.g. Zoho
 * Mail, Google Workspace, Resend SMTP). With neither configured (local dev only)
 * the message is written to .data/outbox so nothing is silently lost.
 */
export async function sendMail(m: Mail): Promise<MailResult> {
  try {
    if (process.env.RESEND_API_KEY) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: FROM, to: m.to, reply_to: m.replyTo, subject: m.subject, text: m.text, html: m.html }),
      });
      if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 300)}`);
      return { status: "sent", via: "resend" };
    }
    if (process.env.SMTP_HOST) {
      const nodemailer = await import("nodemailer");
      const port = Number(process.env.SMTP_PORT ?? 587);
      const t = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
        tls: process.env.SMTP_INSECURE_LOCAL === "true" ? { rejectUnauthorized: false } : undefined,
      });
      await t.sendMail({ from: FROM, to: m.to, replyTo: m.replyTo, subject: m.subject, text: m.text, html: m.html });
      return { status: "sent", via: "smtp" };
    }
    if (process.env.NODE_ENV === "production" && !process.env.ALLOW_OUTBOX) {
      throw new Error("No mail transport configured (set RESEND_API_KEY or SMTP_HOST)");
    }
    await mkdir(".data/outbox", { recursive: true });
    const file = `.data/outbox/${Date.now()}.txt`;
    await writeFile(file, `To: ${m.to.join(", ")}\nReply-To: ${m.replyTo ?? ""}\nSubject: ${m.subject}\n\n${m.text}\n`);
    return { status: "outbox", via: file };
  } catch (e) {
    return { status: "failed", via: "error", error: e instanceof Error ? e.message : String(e) };
  }
}
