import type { Metadata } from "next";
import Link from "next/link";
import { listArticles } from "@/lib/server/articles";
import { PageStory } from "@/components/pagestory/PageStory";
import { chapter } from "@/components/world/chapter";

export const metadata: Metadata = {
  title: "Knowledge: test guides for colour fastness, detergency and dishwashing",
  description: "Practical guides on choosing and using test fabrics, stained fabrics and soiled plates in the laboratory.",
  alternates: { canonical: "/knowledge" },
};

export default async function Page() {
  const articles = await listArticles();
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">Knowledge</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">Guides for laboratories, written by our technical team. The first guides are being written now.</p>
        </div>
        <PageStory story="weave" range={[0, 0.5]} className="h-64 md:h-[360px] md:col-span-5" />
      </div>
      <ul {...chapter("weave", [0.5, 1])} className="mt-10 border-t-2 border-ink">
        {articles.map((a) => (
          <li key={a.slug} className="border-b border-line py-6">
            <Link href={`/knowledge/${a.slug}`} className="group grid gap-2 md:grid-cols-12">
              <span className="font-display text-2xl font-semibold group-hover:underline md:col-span-5">{a.title}</span>
              <span className="text-muted md:col-span-6">{a.summary}</span>
              <span className="text-sm md:col-span-1 md:text-end">{a.status === "outline" ? "Coming soon" : "Read"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
