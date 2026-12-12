"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { APPLICATIONS, countryOptions } from "@/lib/countries";
import { track } from "@/lib/track";

type Kind = "enquiry" | "samples" | "contact" | "dealer" | "monitor" | "custom-stain" | "brochure";
type Field = "company" | "phone" | "country" | "application" | "message";

export type EnquiryFormProps = {
  form: Kind;
  /** Optional fields to show; name and email are always shown. */
  fields?: Field[];
  required?: Field[];
  items?: { slug: string; qty: string }[];
  extra?: Record<string, unknown>;
  submitLabel?: string;
  messageLabel?: string;
  messagePlaceholder?: string;
  initialMessage?: string;
  /** Extra form controls rendered above the contact fields (e.g. dealer questions). */
  children?: React.ReactNode;
  /** Collects values from children controls by name. */
  extraFieldNames?: string[];
  onSent?: (ref: string) => void;
  event?: string;
};

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; ref: string } | { kind: "error"; message: string; fields: Record<string, string> };

const DRAFT_KEY = "ssa-form-draft";

export function EnquiryForm({
  form,
  fields = ["company", "country", "application", "message"],
  required = ["country"],
  items,
  extra,
  submitLabel = "Send enquiry",
  messageLabel = "Message",
  messagePlaceholder,
  initialMessage = "",
  children,
  extraFieldNames = [],
  onSent,
  event = "enquiry-sent",
}: EnquiryFormProps) {
  const uid = useId();
  const pathname = usePathname();
  const started = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const { priority, rest } = countryOptions();

  useEffect(() => {
    started.current = Date.now();
    // Restore contact details typed in any earlier form (this browser only).
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}") as Record<string, string>;
      const f = formRef.current;
      if (f) for (const k of ["name", "email", "company", "phone", "country", "application"]) {
        const el = f.elements.namedItem(k) as HTMLInputElement | null;
        if (el && !el.value && d[k]) el.value = d[k];
      }
    } catch {}
  }, []);

  const errs = state.kind === "error" ? state.fields : {};
  const id = (n: string) => `${uid}-${n}`;
  const req = (f: Field) => required.includes(f);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "");
    const ex: Record<string, unknown> = { ...extra };
    for (const n of extraFieldNames) {
      const all = fd.getAll(n).map(String).filter(Boolean);
      if (all.length) ex[n] = all.length > 1 ? all.join(", ") : all[0];
    }
    const payload = {
      form,
      name: get("name"),
      email: get("email"),
      company: get("company"),
      phone: get("phone"),
      country: get("country"),
      application: get("application"),
      message: get("message"),
      website: get("website"),
      items: items ?? [],
      extra: ex,
      page: pathname,
      referrer: document.referrer.slice(0, 500),
      elapsed: Date.now() - started.current,
    };
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ name: payload.name, email: payload.email, company: payload.company, phone: payload.phone, country: payload.country, application: payload.application }));
    } catch {}
    setState({ kind: "sending" });
    try {
      const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const j = (await r.json()) as { ok: boolean; ref?: string; error?: string; fields?: Record<string, string> };
      if (j.ok && j.ref) {
        setState({ kind: "sent", ref: j.ref });
        track(event, form);
        onSent?.(j.ref);
      } else {
        setState({ kind: "error", message: j.error ?? "Something went wrong.", fields: j.fields ?? {} });
      }
    } catch {
      setState({
        kind: "error",
        message: "We could not reach the server. Check your connection and try again. Nothing you typed has been lost.",
        fields: {},
      });
    }
  }

  useEffect(() => {
    if (state.kind === "sent" || state.kind === "error") statusRef.current?.focus();
  }, [state.kind]);

  if (state.kind === "sent")
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="border-2 border-ink bg-panel p-6 outline-none">
        <p className="font-display text-2xl font-semibold">Thank you. Your message has reached us.</p>
        <p className="mt-2">
          Reference <span className="code font-semibold">{state.ref}</span>. We will reply to you by email. Please keep this reference.
        </p>
        <p className="mt-4 text-sm text-muted">
          Need it faster? Call <a className="underline" href="tel:+917016927135">+91 70169 27135</a> or{" "}
          <a className="underline" href="https://wa.me/919714335596">WhatsApp us</a>.
        </p>
        <p className="mt-4 text-sm">
          <Link href="/products" className="underline">Back to products</Link>
        </p>
      </div>
    );

  const input = "mt-1 block min-h-11 w-full border bg-panel px-3 text-base";
  const border = (n: string) => (errs[n] ? "border-[#b42318] border-2" : "border-line-strong");
  const describe = (n: string) => (errs[n] ? id(n) + "-err" : undefined);
  const err = (n: string) =>
    errs[n] ? (
      <span id={id(n) + "-err"} className="mt-1 block text-sm font-semibold text-[#b42318] [:root[data-light=uv]_&]:text-[#ffb4a8]">
        {errs[n]}
      </span>
    ) : null;
  const label = (n: string, c: React.ReactNode, optional?: boolean) => (
    <label htmlFor={id(n)} className="text-sm font-semibold">
      {c} {optional ? <span className="font-normal text-muted">(optional)</span> : null}
    </label>
  );

  return (
    <form ref={formRef} onSubmit={submit} noValidate action="/api/enquiry" method="post" className="grid gap-5">
      <input type="hidden" name="form" value={form} />
      <input type="hidden" name="page" value={pathname} />
      {/* Honeypot: hidden from people and screen readers. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {children}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          {label("name", "Your name")}
          <input id={id("name")} name="name" autoComplete="name" required aria-invalid={!!errs.name} aria-describedby={describe("name")} className={`${input} ${border("name")}`} />
          {err("name")}
        </div>
        <div>
          {label("email", "Work email")}
          <input id={id("email")} name="email" type="email" autoComplete="email" required aria-invalid={!!errs.email} aria-describedby={describe("email")} className={`${input} ${border("email")}`} />
          {err("email")}
        </div>
        {fields.includes("company") && (
          <div>
            {label("company", "Company or institution", !req("company"))}
            <input id={id("company")} name="company" autoComplete="organization" required={req("company")} aria-invalid={!!errs.company} aria-describedby={describe("company")} className={`${input} ${border("company")}`} />
            {err("company")}
          </div>
        )}
        {fields.includes("phone") && (
          <div>
            {label("phone", "Phone or WhatsApp", !req("phone"))}
            <input id={id("phone")} name="phone" type="tel" autoComplete="tel" className={`${input} ${border("phone")}`} />
          </div>
        )}
        {fields.includes("country") && (
          <div>
            {label("country", "Country", !req("country"))}
            <select id={id("country")} name="country" autoComplete="country-name" required={req("country")} aria-invalid={!!errs.country} aria-describedby={describe("country")} className={`${input} ${border("country")}`} defaultValue="">
              <option value="">Choose…</option>
              <optgroup label="Common">
                {priority.map((c) => <option key={c}>{c}</option>)}
              </optgroup>
              <optgroup label="All countries">
                {rest.map((c) => <option key={c}>{c}</option>)}
              </optgroup>
            </select>
            {err("country")}
          </div>
        )}
        {fields.includes("application") && (
          <div>
            {label("application", "Your work", !req("application"))}
            <select id={id("application")} name="application" className={`${input} ${border("application")}`} defaultValue="">
              <option value="">Choose…</option>
              {APPLICATIONS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
        )}
      </div>
      {fields.includes("message") && (
        <div>
          {label("message", messageLabel, !req("message"))}
          <textarea
            id={id("message")}
            name="message"
            rows={5}
            defaultValue={initialMessage}
            placeholder={messagePlaceholder}
            aria-invalid={!!errs.message}
            aria-describedby={describe("message")}
            className={`${input} ${border("message")} py-2`}
          />
          {err("message")}
        </div>
      )}

      <div ref={state.kind === "error" ? statusRef : undefined} tabIndex={-1} role="alert" className="outline-none">
        {state.kind === "error" && (
          <p className="border-l-4 border-[#b42318] bg-panel p-3 font-semibold">
            {state.message}{" "}
            {!Object.keys(state.fields).length && (
              <a className="underline" href="mailto:karan@sanjayshahassociates.com">Email us instead</a>
            )}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state.kind === "sending"} className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink disabled:opacity-70">
          {state.kind === "sending" ? "Sending…" : submitLabel}
        </button>
        <p className="text-xs text-muted">
          We use your details only to reply. <Link href="/privacy" className="underline">Privacy policy</Link>
        </p>
      </div>
    </form>
  );
}
