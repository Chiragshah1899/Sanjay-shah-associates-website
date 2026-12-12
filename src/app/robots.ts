import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/keystatic", "/print/", "/enquiry", "/thank-you"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
