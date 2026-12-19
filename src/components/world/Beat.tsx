import Link from "next/link";
import type { ReactNode } from "react";
import { FirmMark } from "@/components/FirmMark";
import type { StoryId } from "@/components/pagestory/registry";
import { FIRMS, type FirmId } from "@/lib/site";
import { chapter } from "./chapter";

/**
 * One beat of a page's story: a short caption in the text column while the
 * world behind the page plays `scene`. A full screen tall when 3D is on, so
 * the camera can dwell; ordinary spacing when it is off.
 */
export function Beat({ id, scene, range, firm, title, children, href, linkLabel }: { id: string; scene: StoryId; range?: [number, number]; firm?: FirmId; title: string; children: ReactNode; href?: string; linkLabel?: string }) {
  return (
    <section {...chapter(scene, range)} data-tone={firm} aria-labelledby={id} className="story-beat mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div className="max-w-md">
        {firm && (
          <p className={`flex items-center gap-2 text-sm font-semibold ${firm === "ssa" ? "text-ssa" : "text-tfi"}`}>
            <FirmMark firm={firm} />
            {FIRMS[firm].name}
          </p>
        )}
        <h2 id={id} className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">
          {title}
        </h2>
        <div className="mt-4 text-lg text-muted">{children}</div>
        {href && (
          <Link href={href} className="mt-5 inline-block font-semibold text-accent underline underline-offset-4">
            {linkLabel}
          </Link>
        )}
      </div>
    </section>
  );
}
