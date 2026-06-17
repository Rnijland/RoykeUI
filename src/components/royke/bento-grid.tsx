"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";

import { cn } from "@/lib/utils";

interface BentoGridProps {
  children: React.ReactNode;
  /** Entrance behaviour. "in-view" (default) staggers cards as the grid enters. */
  reveal?: "in-view" | "none";
  /** Seconds between each card's entrance. Default 0.08. */
  stagger?: number;
  className?: string;
}

interface BentoCardProps {
  title: React.ReactNode;
  /** One-sentence client problem. */
  problem?: React.ReactNode;
  /** Proof / relevance tag (e.g. "Chambers Band 1") — rendered as a gold accent chip. */
  tag?: React.ReactNode;
  /** Small category label above the title. */
  category?: React.ReactNode;
  href?: string;
  /** Background media slot (image/video). */
  media?: React.ReactNode;
  /** Bento footprint at lg+. Default is a single cell. */
  span?: "default" | "wide" | "tall" | "feature";
  className?: string;
}

const SPAN_CLASS: Record<NonNullable<BentoCardProps["span"]>, string> = {
  default: "",
  wide: "sm:col-span-2",
  tall: "lg:row-span-2",
  feature: "sm:col-span-2 lg:col-span-2 lg:row-span-2",
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

/**
 * Responsive bento grid with a staggered scroll-in entrance. Designed to pair
 * with {@link BentoCard}. Honors `prefers-reduced-motion` (renders static) and
 * is SSR-safe. A 6-card layout fills a tidy 3×3 when one card is `span="feature"`.
 */
export function BentoGrid({
  children,
  reveal = "in-view",
  stagger = 0.08,
  className,
}: BentoGridProps) {
  const reduced = useReducedMotion();
  const animate = reveal === "in-view" && !reduced;

  return (
    <motion.div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[16rem]",
        className
      )}
      {...(animate
        ? {
            initial: "hidden",
            whileInView: "show",
            viewport: { once: true, amount: 0.15 },
            variants: { hidden: {}, show: { transition: { staggerChildren: stagger } } },
          }
        : {})}
    >
      {children}
    </motion.div>
  );
}

/**
 * A single practice/feature tile: full-bleed media, a deep-blue scrim, and the
 * practice name, client problem, category, and a gold proof tag. Subtle hover
 * lift + image zoom + brand keyline. Whole card is one link when `href` is set.
 */
export function BentoCard({
  title,
  problem,
  tag,
  category,
  href,
  media,
  span = "default",
  className,
}: BentoCardProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      variants={itemVariants}
      whileHover={reduced ? undefined : { y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={cn(
        "group relative flex min-h-[15rem] flex-col justify-end overflow-hidden rounded-[7px] border bg-card ring-0 ring-primary transition-[box-shadow] duration-300 hover:ring-2",
        SPAN_CLASS[span],
        className
      )}
    >
      {/* Media */}
      {media && (
        <div
          aria-hidden
          className="absolute inset-0 transition-transform duration-500 group-hover:scale-105 [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
        >
          {media}
        </div>
      )}

      {/* Scrim for text legibility */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(7,59,99,0.92) 0%, rgba(7,59,99,0.35) 45%, rgba(7,59,99,0.05) 100%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col gap-2 p-6">
        {category && (
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/65">
            {category}
          </span>
        )}
        <h3 className="text-xl font-semibold leading-tight text-white md:text-2xl">{title}</h3>
        {problem && <p className="max-w-prose text-sm text-white/80">{problem}</p>}
        {tag && (
          <span className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#b58a3b]/45 px-2.5 py-1 text-[11px] font-medium text-[#e3c789]">
            {tag}
          </span>
        )}
      </div>

      {href && (
        <Link
          href={href}
          aria-label={typeof title === "string" ? title : undefined}
          className="absolute inset-0 z-20 rounded-[7px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        />
      )}
    </motion.div>
  );
}
