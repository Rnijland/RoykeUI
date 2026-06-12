"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

interface TextRevealProps {
  children: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** Split granularity. Lines get a masked slide-up; words/chars stagger-fade. */
  mode?: "lines" | "words" | "chars";
  /** Tie the reveal to scroll position instead of playing once on enter. */
  scrub?: boolean;
  className?: string;
}

/**
 * GSAP SplitText reveal (SplitText is free since GSAP 3.13). Masked
 * line-by-line slide-ups are the signature "motion site" headline treatment.
 */
export function TextReveal({
  children,
  as: Tag = "h2",
  mode = "lines",
  scrub = false,
  className,
}: TextRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current?.firstElementChild;
      if (!el) return;

      const split = SplitText.create(el, {
        type: mode,
        ...(mode === "lines" ? { mask: "lines" } : {}),
      });
      const targets =
        mode === "lines" ? split.lines : mode === "words" ? split.words : split.chars;

      gsap.from(targets, {
        yPercent: mode === "lines" ? 110 : 60,
        opacity: mode === "lines" ? 1 : 0,
        stagger: mode === "chars" ? 0.015 : 0.08,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          ...(scrub
            ? { end: "top 35%", scrub: true }
            : { toggleActions: "play none none reverse" }),
        },
      });

      return () => split.revert();
    },
    { scope: ref, dependencies: [mode, scrub] }
  );

  return (
    <div ref={ref}>
      <Tag className={cn(className)}>{children}</Tag>
    </div>
  );
}
