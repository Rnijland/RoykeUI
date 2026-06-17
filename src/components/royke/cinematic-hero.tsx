"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { TextReveal } from "./text-reveal";

interface CinematicHeroProps {
  /** Backdrop slot: a <video>/<img>, or a scroll-scrub primitive. Sits full-bleed behind the content. */
  media?: React.ReactNode;
  /**
   * "editorial" (default) — content on a constrained grid, aligned left, with a
   * directional brand scrim so the copy stays legible.
   * "immersive" — centered content over an evenly darkened full-bleed backdrop.
   */
  layout?: "editorial" | "immersive";
  /** Legibility overlay. "brand" (default) = deep-blue gradient, "scrim" = neutral, "none" = none. */
  overlay?: "brand" | "scrim" | "none";
  eyebrow?: React.ReactNode;
  /** H1 text. Revealed line-by-line (static under prefers-reduced-motion). */
  title: string;
  subtitle?: React.ReactNode;
  /** Call-to-action slot (e.g. primary + secondary buttons). */
  actions?: React.ReactNode;
  /** Optional inline proof strip rendered under the actions. */
  proof?: React.ReactNode;
  align?: "left" | "center";
  /** Subtle backdrop parallax on scroll. Auto-disabled under reduced motion. Default true. */
  parallax?: boolean;
  /** Show the bottom scroll indicator. Default true. */
  scrollCue?: boolean;
  className?: string;
}

// Built as inline styles (raw CSS) — Tailwind's `/alpha` syntax is not valid
// inside an arbitrary linear-gradient() value.
const OVERLAYS: Record<
  NonNullable<CinematicHeroProps["overlay"]>,
  Record<"editorial" | "immersive", React.CSSProperties>
> = {
  brand: {
    editorial: {
      background:
        "linear-gradient(105deg, rgba(7,59,99,0.92) 0%, rgba(7,59,99,0.55) 38%, rgba(7,59,99,0) 78%)",
    },
    immersive: { background: "rgba(7,59,99,0.6)" },
  },
  scrim: {
    editorial: {
      background:
        "linear-gradient(105deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 40%, rgba(0,0,0,0) 80%)",
    },
    immersive: { background: "rgba(0,0,0,0.55)" },
  },
  none: { editorial: {}, immersive: {} },
};

/**
 * Content-ready cinematic hero. Composes the existing {@link TextReveal} for a
 * restrained line-by-line headline and accepts any backdrop via the `media`
 * slot. Light-editorial defaults; everything tunable via props. Honors
 * `prefers-reduced-motion` (static headline, no parallax) and is SSR-safe.
 */
export function CinematicHero({
  media,
  layout = "editorial",
  overlay = "brand",
  eyebrow,
  title,
  subtitle,
  actions,
  proof,
  align = layout === "immersive" ? "center" : "left",
  parallax = true,
  scrollCue = true,
  className,
}: CinematicHeroProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const driftY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);
  const driftEnabled = parallax && !reduced;

  const centered = align === "center";

  return (
    <section
      ref={ref}
      className={cn(
        "relative flex min-h-[90vh] w-full overflow-hidden text-white",
        centered ? "items-center" : "items-end md:items-center",
        className
      )}
    >
      {/* Backdrop */}
      {media ? (
        <motion.div
          aria-hidden
          style={{ y: driftEnabled ? driftY : 0 }}
          className="absolute inset-0 scale-110 [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
        >
          {media}
        </motion.div>
      ) : (
        <div aria-hidden className="absolute inset-0 bg-[var(--brand-deep,#073b63)]" />
      )}

      {/* Legibility overlay */}
      {overlay !== "none" && (
        <div aria-hidden className="absolute inset-0" style={OVERLAYS[overlay][layout]} />
      )}

      {/* Content on a constrained grid */}
      <div
        className={cn(
          "relative mx-auto flex w-full max-w-7xl flex-col px-6 py-28 md:px-10",
          centered ? "items-center text-center" : "items-start text-left"
        )}
      >
        {eyebrow && (
          <p
            className={cn(
              "mb-5 text-xs font-medium uppercase tracking-[0.22em] text-white/70",
              centered ? "mx-auto" : ""
            )}
          >
            {eyebrow}
          </p>
        )}

        <div className={cn("max-w-4xl", centered && "mx-auto")}>
          {reduced ? (
            <h1 className="text-balance text-4xl font-medium leading-[1.05] tracking-tight [font-family:var(--font-serif),Georgia,serif] md:text-6xl lg:text-7xl">
              {title}
            </h1>
          ) : (
            <TextReveal
              as="h1"
              mode="lines"
              className="text-balance text-4xl font-medium leading-[1.05] tracking-tight [font-family:var(--font-serif),Georgia,serif] md:text-6xl lg:text-7xl"
            >
              {title}
            </TextReveal>
          )}
        </div>

        {subtitle && (
          <p
            className={cn(
              "mt-6 max-w-2xl text-pretty text-lg text-white/85 md:text-xl",
              centered && "mx-auto"
            )}
          >
            {subtitle}
          </p>
        )}

        {actions && (
          <div
            className={cn(
              "mt-9 flex flex-wrap items-center gap-3",
              centered && "justify-center"
            )}
          >
            {actions}
          </div>
        )}

        {proof && (
          <div className={cn("mt-12 w-full", centered && "flex justify-center")}>{proof}</div>
        )}
      </div>

      {/* Scroll cue */}
      {scrollCue && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center text-white/70"
        >
          <span
            className={cn(
              "text-2xl leading-none",
              !reduced && "motion-safe:animate-bounce"
            )}
          >
            ↓
          </span>
        </div>
      )}
    </section>
  );
}
