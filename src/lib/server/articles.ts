import "server-only";
import Markdoc from "@markdoc/markdoc";
import { createReader } from "@keystatic/core/reader";
import config from "../../../keystatic.config";

const reader = createReader(process.cwd(), config);

export async function listArticles() {
  "use cache";
  const all = await reader.collections.articles.all();
  return all
    .map((a) => ({ slug: a.slug, title: a.entry.title, summary: a.entry.summary, status: a.entry.status }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function getArticle(slug: string) {
  "use cache";
  const a = await reader.collections.articles.read(slug, { resolveLinkedFiles: true });
  if (!a) return null;
  // Transform here so the cached value is plain data.
  const content = JSON.parse(JSON.stringify(Markdoc.transform(a.body.node)));
  return { title: a.title, summary: a.summary, status: a.status, related: [...a.related], content };
}
