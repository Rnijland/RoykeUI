"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

interface ParallaxLayerProps {
  children: React.ReactNode;
  /**
   * Drift amount in percent of the element's height over the full viewport
   * crossing. Positive = moves slower than scroll (background feel),
   * negative = faster (foreground).
   */
  offset?: number;
  className?: string;
}

/**
 * Parallax via motion's useScroll + useTransform. Where the browser supports
 * the native ScrollTimeline API, motion runs this off the main thread.
 */
export function ParallaxLayer({ children, offset = 20, className }: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [`${offset}%`, `${-offset}%`]);

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <motion.div style={{ y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
