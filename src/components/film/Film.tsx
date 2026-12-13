import Link from "next/link";
import type { ReactNode } from "react";
import { FilmStage } from "./FilmStage";
import type { FilmStation } from "./types";

export type FilmCaption = {
  kicker?: string;
  title: string;
  body?: ReactNode;
  href?: string;
  linkLabel?: string;
  /** Shown beside the caption when the 3D version is off. */
  still?: ReactNode;
};

/**
 * A scroll film: a pinned 3D stage the products pass through, with captions
 * that scroll over it. Full width, so place it outside the page container.
 * With 3D off it is a plain list on the same dark band (captions and stills).
 */
export function Film({ id, label, title, intro, stations, captions }: { id: string; label: string; title: string; intro?: ReactNode; stations: FilmStation[]; captions: FilmCaption[] }) {
  return (
    <section data-story data-film aria-labelledby={`${id}-h`} className="film relative mt-16">
      <a href={`#${id}-end`} className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-20 focus:z-30 focus:bg-panel focus:px-3 focus:py-2">
        Skip the film
      </a>
      <div className="film-stage page-story-slot sticky top-0 z-0 h-[100svh]">
        <FilmStage stations={stations} label={label} />
      </div>
      <div className="film-content relative z-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <header className="film-head py-12">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
            <h2 id={`${id}-h`} className="mt-3 max-w-xl font-display text-4xl font-semibold leading-[1.05] sm:text-5xl">
              {title}
            </h2>
            {intro && <div className="mt-4 max-w-md text-lg text-muted">{intro}</div>}
          </header>
          <ol>
            {captions.map((c, i) => (
              <li key={i} data-film-block className="film-block">
                <div className="film-card flex max-w-md gap-5">
                  {c.still && <div className="film-still w-24 shrink-0">{c.still}</div>}
                  <div>
                    {c.kicker && <p className="tnum text-xs uppercase tracking-[0.16em] text-muted">{c.kicker}</p>}
                    <h3 className="mt-2 font-display text-2xl font-semibold leading-tight sm:text-3xl">{c.title}</h3>
                    {c.body && <div className="mt-3 text-muted">{c.body}</div>}
                    {c.href && (
                      <Link href={c.href} className="mt-4 inline-block font-semibold text-accent underline underline-offset-4">
                        {c.linkLabel ?? "View"} →
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div id={`${id}-end`} className="h-px" />
    </section>
  );
}
