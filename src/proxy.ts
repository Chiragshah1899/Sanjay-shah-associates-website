import { NextResponse, type NextRequest } from "next/server";

/** Basic-auth gate for the enquiry admin and CSV export. */
export function proxy(req: NextRequest) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return new NextResponse("Admin is disabled: set ADMIN_PASSWORD.", { status: 503 });
  const auth = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = auth.split(" ");
  if (scheme === "Basic" && encoded) {
    const [, pw] = atob(encoded).split(":");
    if (pw === pass) return NextResponse.next();
  }
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="SSA admin"' } });
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
