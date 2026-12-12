import Link from "next/link";
import { SCENES, CHOICES } from "./scenes";
import { SCENE_ART } from "./SceneArt";
import { StoryStage, StoryModeButton } from "./StoryStage";

/**
 * "Stained on purpose": one text, three versions.
 * The server renders captions and still images (data-mode="stills"). On capable
 * devices StoryStage loads the 3D scene after first paint and switches the
 * section to data-mode="3d": stills hide, and the captions scroll like title
 * cards over a full-screen canvas pinned behind them.
 */
export function Story() {
  const Scene1 = SCENE_ART[0];
  return (
    <section
      data-story
      data-mode="stills"
      aria-label="Stained on purpose: how a test material is made and used"
      className="relative"
    >
      {/* ── Full-screen 3D stage, pinned behind the captions ───── */}
      <div className="story-stage-col sticky top-0 z-0 h-[100svh]">
        <StoryStage />
      </div>

      <div className="story-content relative z-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          {/* ── 01 Swatch: the opening screen ─────────────────────── */}
          <div
            data-scene-block
            className="story-block story-hero grid gap-6 pt-6 pb-10 md:grid-cols-12 md:pt-10"
          >
            <div className="md:col-span-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-4">
                <p className="tnum text-xs uppercase tracking-[0.16em] text-muted">
                  01 / 08 · Swatch
                </p>
                <a
                  href="#products"
                  className="text-sm font-semibold underline underline-offset-4"
                >
                  Skip to products ↓
                </a>
              </div>
              <h1
                id="hero-h"
                className="mt-8 font-display text-[clamp(3.2rem,8.4vw,7.6rem)] font-bold leading-[0.88] tracking-[-0.045em] md:mt-12"
              >
                Stained
                <br />
                on purpose.
              </h1>
              <p className="mt-8 max-w-xl text-lg leading-relaxed sm:text-xl">
                {SCENES[0].body}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="inline-flex min-h-12 items-center bg-accent px-6 font-semibold text-accent-ink hover:opacity-90"
                >
                  Find a test material
                </Link>
                <Link
                  href="/enquiry?type=samples"
                  data-track="sample-request"
                  className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-semibold hover:bg-ink hover:text-bg"
                >
                  Request samples
                </Link>
              </div>
              <StoryModeButton />
            </div>
            <div className="story-inline md:col-span-5 md:col-start-8 md:pt-6">
              <div className="relative mx-auto aspect-[4/3] max-w-xl md:aspect-[4/5]">
                <div className="absolute inset-0 overflow-hidden border border-line bg-surface">
                  <div className="absolute inset-0 scale-[1.25] md:scale-[1.45]">
                    <Scene1 />
                  </div>
                </div>
                <p className="absolute -bottom-7 start-0 text-xs text-muted">
                  <span className="code">TFI-22</span> Indian curry on cotton
                </p>
              </div>
            </div>
          </div>

          {/* ── 02–08 ─────────────────────────────────────────────── */}
          {SCENES.slice(1).map((s) => {
            const Art = SCENE_ART[s.n - 1];
            const flip = s.n % 2 === 0;
            return (
              <div
                key={s.id}
                id={`scene-${s.id}`}
                data-scene-block
                className="story-block border-t border-line"
              >
                <div className="story-block-inner grid items-center gap-6 py-12 md:grid-cols-12 md:gap-10 md:py-16">
                  <div
                    className={`story-caption md:col-span-5 ${flip ? "story-flip md:order-2 md:col-start-8" : ""}`}
                  >
                    <p className="tnum text-xs uppercase tracking-[0.16em] text-muted">
                      {String(s.n).padStart(2, "0")} / 08 · {s.title}
                      {s.illustration && (
                        <span className="ms-2 border border-line-strong px-1.5 py-0.5 normal-case tracking-normal">
                          Illustration
                        </span>
                      )}
                    </p>
                    <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.08] sm:text-4xl">
                      {s.heading}
                    </h2>
                    <p className="mt-4 max-w-md text-lg text-muted">{s.body}</p>
                    {s.link && (
                      <Link
                        href={s.link.href}
                        className="mt-5 inline-block font-semibold text-accent underline underline-offset-4"
                      >
                        {s.link.label} →
                      </Link>
                    )}
                  </div>
                  <div
                    className={`story-inline md:col-span-7 ${flip ? "md:order-1 md:col-start-1" : ""}`}
                  >
                    <div className="aspect-[4/3] border border-line bg-surface">
                      <Art />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Choices ───────────────────────────────────────────── */}
        <div className="story-end border-t border-line">
          <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              Where do you work?
            </h2>
            <ul className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
              {CHOICES.map((c) => (
                <li key={c.href} className="bg-panel">
                  <Link
                    href={c.href}
                    className="group block h-full p-6 hover:bg-surface"
                  >
                    <span className="block font-display text-xl font-semibold group-hover:underline">
                      {c.label}
                    </span>
                    <span className="mt-2 block text-sm text-muted">
                      {c.note}
                    </span>
                    <span aria-hidden className="mt-6 block text-accent">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
