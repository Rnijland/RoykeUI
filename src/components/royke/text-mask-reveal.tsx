"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

interface TextMaskRevealProps {
  /** The statement text. Stays real, selectable DOM text — accessible and in the document outline. */
  text: string;
  /** Media shown *through* the letters: a <video>/<img> (or next/image). Decorative. */
  media: React.ReactNode;
  /** Page background tone the section sits on. Picks the blend mode so the effect reads correctly. */
  tone?: "light" | "dark";
  /** Semantic tag for the text. Default "h2". */
  as?: "h2" | "h3" | "div";
  /** How the block animates in. Default "in-view". */
  reveal?: "in-view" | "scrub" | "none";
  /** Subtlety of the reveal motion, 0–1. Default 0.8. */
  intensity?: number;
  /** Extra classes for the text element (e.g. to override the font size). */
  className?: string;
}

const TONES = {
  light: { bg: "#f7f8fa", text: "#000000", blend: "screen" as const },
  dark: { bg: "#0b1620", text: "#ffffff", blend: "multiply" as const },
};

/**
 * A single "statement" moment: media plays *inside* a giant headline via
 * mix-blend-mode, while the text itself remains real, selectable, accessible
 * DOM text in any font (no SVG-font workarounds, not image-only).
 *
 * Use at most once per page — a quiet cinematic accent, never the message.
 * Honors `prefers-reduced-motion` (renders the final state) and is SSR-safe.
 */
export function TextMaskReveal({
  text,
  media,
  tone = "light",
  as: Tag = "h2",
  reveal = "in-view",
  intensity = 0.8,
  className,
}: TextMaskRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const t = TONES[tone];

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const scrubScale = useTransform(scrollYProgress, [0, 1], [1 + 0.06 * intensity, 1]);
  const scrubOpacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);

  const isScrub = reveal === "scrub" && !reduced;
  const isInView = reveal === "in-view" && !reduced;
  const fromScale = 1 - 0.05 * intensity;

  return (
    <section className="w-full" style={{ background: t.bg }}>
      <motion.div
        ref={ref}
        className="relative isolate flex min-h-[55vh] items-center justify-center overflow-hidden px-6 md:min-h-[78vh]"
        style={isScrub ? { scale: scrubScale, opacity: scrubOpacity } : undefined}
        {...(isInView
          ? {
              initial: { opacity: 0, scale: fromScale },
              whileInView: { opacity: 1, scale: 1 },
              viewport: { once: true, amount: 0.4 },
              transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
            }
          : {})}
      >
        {/* Media behind the knockout text */}
        <div
          aria-hidden
          className="absolute inset-0 [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
        >
          {media}
        </div>

        {/* Full-cover blend layer: its solid bg hides the media everywhere, and the
            text glyphs blend through to reveal the media only inside the letters. */}
        <div
          className="absolute inset-0 z-10 flex items-center justify-center px-6"
          style={{ background: t.bg, mixBlendMode: t.blend }}
        >
          <Tag
            className={cn(
              "m-0 w-full text-center font-bold uppercase leading-[0.9] tracking-tight",
              className
            )}
            style={{ color: t.text, fontSize: "clamp(2.75rem, 16vw, 16rem)" }}
          >
            {text}
          </Tag>
        </div>
      </motion.div>
    </section>
  );
}
