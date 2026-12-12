import Link from "next/link";
import { PageStory } from "@/components/pagestory/PageStory";

export function NotFoundContent() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="code text-sm text-muted">404</p>
          <h1 className="mt-2 font-display text-5xl font-bold tracking-tight">This page has washed out.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">The address may be old or mistyped. Search for a code or material instead:</p>
          <form action="/products" role="search" className="mt-6 flex max-w-xl gap-2">
            <label htmlFor="nf-q" className="sr-only">Search by code, fibre or stain</label>
            <input id="nf-q" name="q" placeholder="e.g. 104, TFI-22, wool" className="min-h-12 flex-1 border border-line-strong bg-panel px-4" />
            <button className="min-h-12 bg-ink px-6 font-semibold text-bg">Search</button>
          </form>
          <ul className="mt-10 grid gap-2 text-lg">
            <li><Link className="underline" href="/products">All products</Link></li>
            <li><Link className="underline" href="/stain-library">Stain Library</Link></li>
            <li><Link className="underline" href="/contact">Contact us</Link></li>
            <li><Link className="underline" href="/">Home</Link></li>
          </ul>
        </div>
        <PageStory story="washout" className="h-64 md:h-[360px] md:col-span-5" />
      </div>
    </div>
  );
}
