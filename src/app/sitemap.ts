import type { MetadataRoute } from "next";
import { products } from "@/data";
import { SITE } from "@/lib/site";
import { listArticles } from "@/lib/server/articles";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    "", "/products", "/products/test-fabrics-and-yarns", "/products/standard-test-materials", "/products/stained-fabrics",
    "/products/stain-tiles", "/sanjay-shah-associates", "/test-fab-india", "/stain-library", "/custom-stain-monitor", "/find-by-standard", "/quality", "/dealers",
    "/about", "/knowledge", "/contact", "/downloads", "/privacy",
  ];
  const articles = (await listArticles()).filter((a) => a.status === "published");
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 })),
    ...products.map((p) => ({ url: `${SITE.url}/products/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...articles.map((a) => ({ url: `${SITE.url}/knowledge/${a.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
