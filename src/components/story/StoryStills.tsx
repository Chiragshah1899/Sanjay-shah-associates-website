import Link from "next/link";
import { SCENES, CHOICES } from "./scenes";
import { SCENE_ART } from "./SceneArt";

/**
 * The story as composed still images with the same text as the 3D version.
 * Shown for reduced motion, devices without WebGL, and as the server-rendered
 * HTML underneath the 3D canvas (so search engines and screen readers get it).
 */
export function StoryStills({ from = 2 }: { from?: number }) {
  return (
    <ol className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10" aria-label="How a test material is made and used">
      {SCENES.filter((s) => s.n >= from).map((s) => {
        const Art = SCENE_ART[s.n - 1];
        const flip = s.n % 2 === 0;
        return (
          <li key={s.id} id={`scene-${s.id}`} className="grid items-center gap-6 border-t border-line py-12 md:grid-cols-12 md:gap-10 md:py-16">
            <div className={`md:col-span-5 ${flip ? "md:order-2 md:col-start-8" : ""}`}>
              <p className="tnum text-xs uppercase tracking-[0.16em] text-muted">
                {String(s.n).padStart(2, "0")} / 08 · {s.title}
                {s.illustration && <span className="ms-2 border border-line-strong px-1.5 py-0.5 normal-case tracking-normal">Illustration</span>}
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.08] sm:text-4xl">{s.heading}</h2>
              <p className="mt-4 max-w-md text-lg text-muted">{s.body}</p>
              {s.link && (
                <Link href={s.link.href} className="mt-5 inline-block font-semibold text-accent underline underline-offset-4">
                  {s.link.label} →
                </Link>
              )}
            </div>
            <div className={`md:col-span-7 ${flip ? "md:order-1 md:col-start-1" : ""}`}>
              <div className="aspect-[4/3] border border-line bg-surface">
                <Art />
              </div>
            </div>
          </li>
        );
      })}
      <li className="border-t border-line py-12">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">Where do you work?</h2>
        <ul className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
          {CHOICES.map((c) => (
            <li key={c.href} className="bg-panel">
              <Link href={c.href} className="group block h-full p-6 hover:bg-surface">
                <span className="block font-display text-xl font-semibold group-hover:underline">{c.label}</span>
                <span className="mt-2 block text-sm text-muted">{c.note}</span>
                <span aria-hidden className="mt-6 block text-accent">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </li>
    </ol>
  );
}
