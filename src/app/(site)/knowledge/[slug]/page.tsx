import Markdoc from "@markdoc/markdoc";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import React from "react";
import { getProduct, productTitle } from "@/data";
import { getArticle, listArticles } from "@/lib/server/articles";

export async function generateStaticParams() {
  return (await listArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/knowledge/[slug]">): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: `/knowledge/${(await params).slug}` },
    robots: a.status === "outline" ? { index: false } : undefined,
  };
}

export default async function Page({ params }: PageProps<"/knowledge/[slug]">) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/knowledge" className="hover:underline">Knowledge</Link> /
      </nav>
      <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">{a.title}</h1>
      <p className="mt-4 text-lg text-muted">{a.summary}</p>
      {a.status === "outline" && (
        <p className="mt-6 border-l-4 border-accent bg-panel p-4 text-sm">
          This guide is an outline. Our technical team is writing it. In the meantime, <Link className="underline" href="/contact">ask us directly</Link>.
        </p>
      )}
      <div className="mt-8 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:mt-1 [&_p]:mt-3 [&_p]:text-lg [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-5">
        {Markdoc.renderers.react(a.content, React)}
      </div>
      {a.related.length > 0 && (
        <aside className="mt-12 border-t-2 border-ink pt-6" aria-labelledby="rel-h">
          <h2 id="rel-h" className="font-display text-xl font-semibold">Products in this guide</h2>
          <ul className="mt-3 grid gap-1">
            {a.related.map((s) => {
              const p = getProduct(s);
              return p ? <li key={s}><Link href={`/products/${s}`} className="underline">{productTitle(p)}</Link></li> : null;
            })}
          </ul>
        </aside>
      )}
    </article>
  );
}
