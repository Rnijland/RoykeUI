"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

interface StickyCardStackProps {
  /** One card per child. Each child should fill its container. */
  children: React.ReactNode[];
  className?: string;
}

function StackedCard({
  index,
  total,
  progress,
  children,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  children: React.ReactNode;
}) {
  // As the NEXT card arrives, this one recedes: scales down and dims.
  const start = index / total;
  const end = (index + 1) / total;
  const scale = useTransform(progress, [start, end], [1, 0.92]);
  const brightness = useTransform(progress, [start, end], [1, 0.5]);
  const filter = useTransform(brightness, (b) => `brightness(${b})`);

  return (
    <div className="sticky top-0 flex h-screen items-center justify-center">
      <motion.div
        style={{
          scale: index === total - 1 ? 1 : scale,
          filter: index === total - 1 ? "none" : filter,
          top: `calc(${index * 1.5}rem)`,
        }}
        className="relative h-[75vh] w-[min(90vw,64rem)] origin-top overflow-hidden rounded-2xl will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * The "deck of cards" section: each card pins to the viewport and recedes
 * as the next one scrolls over it. Pure motion/react — no GSAP needed.
 */
export function StickyCardStack({ children, className }: StickyCardStackProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const total = children.length;

  return (
    <div ref={ref} className={cn("relative", className)}>
      {children.map((child, i) => (
        <StackedCard key={i} index={i} total={total} progress={scrollYProgress}>
          {child}
        </StackedCard>
      ))}
    </div>
  );
}
