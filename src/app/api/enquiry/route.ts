import { headers } from "next/headers";
import { handleSubmission } from "@/lib/server/enquiry";

function meta(h: Headers) {
  return {
    ip: (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown",
    ipCountry: h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "",
    userAgent: h.get("user-agent") ?? "",
  };
}

export async function POST(req: Request) {
  const h = await headers();
  const isJson = (req.headers.get("content-type") ?? "").includes("application/json");
  let body: Record<string, unknown>;
  if (isJson) {
    body = await req.json().catch(() => ({}));
  } else {
    // No-JavaScript fallback: plain HTML form post.
    const fd = await req.formData();
    body = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));
    if (typeof body.items === "string") body.items = body.items ? JSON.parse(body.items) : [];
    body.elapsed = 0;
  }
  const result = await handleSubmission(body, meta(h));
  if (isJson) return Response.json(result, { status: result.ok ? 200 : 400 });
  const back = new URL(typeof body.page === "string" && body.page.startsWith("/") ? body.page : "/contact", req.url);
  if (result.ok) return Response.redirect(new URL(`/thank-you?ref=${result.ref}`, req.url), 303);
  back.searchParams.set("error", result.error);
  return Response.redirect(back, 303);
}
