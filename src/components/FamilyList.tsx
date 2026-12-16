import Link from "next/link";
import { AddToEnquiry } from "@/components/EnquiryButtons";
import { Swatch } from "@/components/Swatch";
import { displayCode, productTitle, type Product } from "@/data";
import { PageStory } from "@/components/pagestory/PageStory";
import type { StoryId } from "@/components/pagestory/registry";

/** Specification-row list, used on family pages. */
export function FamilyList({ title, items, note }: { title: string; items: Product[]; note?: string }) {
  if (!items.length) return null;
  return (
    <section className="mt-12" aria-label={title}>
      <h2 className="border-b-2 border-ink pb-2 font-display text-2xl font-semibold">
        {title} <span className="tnum text-base font-normal text-muted">{items.length}</span>
      </h2>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
      <ul>
        {items.map((p) => (
          <li key={p.slug} className="group grid grid-cols-[2.5rem_5rem_1fr_auto] items-center gap-x-4 border-b border-line py-2.5 sm:grid-cols-[2.5rem_6rem_1fr_16rem_auto]">
            <Swatch product={p} size="sm" className="w-10" />
            <span className="code text-sm">{displayCode(p)}</span>
            <Link href={`/products/${p.slug}`} className="font-semibold underline-offset-4 hover:underline">{p.name}</Link>
            <span className="hidden text-sm text-muted sm:block">{p.uses.join(", ")}</span>
            <AddToEnquiry slug={p.slug} label={productTitle(p)} compact />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FamilyHeader({ kicker, title, intro, story, children }: { kicker: string; title: string; intro: React.ReactNode; story?: StoryId; children?: React.ReactNode }) {
  return (
    <header className="grid gap-8 md:grid-cols-12">
      <div className="md:col-span-7">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          {kicker.startsWith("Test Fab India") ? (
            <Link href="/test-fab-india" className="hover:underline">Test Fab India</Link>
          ) : (
            <Link href="/sanjay-shah-associates" className="hover:underline">Sanjay Shah &amp; Associates</Link>
          )}{" "}
          / <span aria-current="page">{title}</span>
        </nav>
        <p className="mt-6 text-xs uppercase tracking-[0.16em] text-muted">{kicker}</p>
        <h1 className="mt-2 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">{title}</h1>
        <div className="mt-5 max-w-2xl text-lg text-muted">{intro}</div>
        {story && children && <PageStory story={story} className="mt-8 h-56 md:h-64" />}
      </div>
      <div className="md:col-span-5">{children ?? (story && <PageStory story={story} className="h-64 md:h-[360px]" />)}</div>
    </header>
  );
}
