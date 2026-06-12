---
name: motion-react-sections
description: Scroll-linked React sections with motion (motion.dev, ex-Framer Motion) — useScroll/useTransform/useSpring patterns for sticky card stacks, zoom heroes, parallax collages and progress bars. Use for React-idiomatic scroll motion in Next.js without GSAP, or when composing with shadcn/Aceternity-style components.
---

# motion.dev Scroll Sections

`pnpm add motion` — import from `motion/react` (the package was renamed from framer-motion; same API). Where the browser supports the native ScrollTimeline API, motion runs scroll-linked animations hardware-accelerated.

Reference implementations: `src/components/royke/{sticky-card-stack,parallax-layer,scroll-progress}.tsx` and `src/app/demos/motion/page.tsx` in the RoykeUI repo (github.com/Rnijland/RoykeUI).

## The three-hook stack

```tsx
"use client";
import { motion, useScroll, useTransform, useSpring } from "motion/react";

const ref = useRef<HTMLDivElement>(null);
const { scrollYProgress } = useScroll({
  target: ref,
  offset: ["start end", "end start"], // 0 when ref's top hits viewport bottom → 1 when its bottom hits viewport top
});
const y = useTransform(scrollYProgress, [0, 1], ["20%", "-20%"]);
const smooth = useSpring(y, { stiffness: 100, damping: 30 });
// <motion.div style={{ y: smooth }} />
```

`offset` strings are `"<target-edge> <viewport-edge>"`. Common pairs:
- `["start end", "end start"]` — full crossing (parallax)
- `["start start", "end end"]` — within a tall section (pinned scenes)
- `["start start", "end start"]` — while section scrolls away (exit heroes)

## Pattern: zoom hero

150vh section, sticky inner viewport; background scales up and content fades as you scroll past:

```tsx
const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
const scale = useSpring(useTransform(scrollYProgress, [0, 1], [1, 1.4]), { stiffness: 100, damping: 30 });
const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
```

## Pattern: sticky card stack (deck of cards)

Each card is `sticky top-0 h-screen`; one progress value for the whole stack, sliced per card so each recedes as the next covers it:

```tsx
const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start start", "end end"] });
// per card i of n:
const scale = useTransform(scrollYProgress, [i / n, (i + 1) / n], [1, 0.92]);
const brightness = useTransform(scrollYProgress, [i / n, (i + 1) / n], [1, 0.5]);
const filter = useTransform(brightness, (b) => `brightness(${b})`);
// last card: no recede. Offset each card top by `calc(${i * 1.5}rem)` for the stacked-paper look.
```

Note: hooks per card → render cards as a child component (`<StackedCard index={i} progress={scrollYProgress}>`), passing the MotionValue down — MotionValues don't trigger re-renders.

## Pattern: parallax collage

Wrapper measures, inner drifts; overscan the child (~130% height) so edges never show:

```tsx
<div ref={ref} className="overflow-hidden">
  <motion.div style={{ y }} className="h-[130%] -translate-y-[12%]">…image…</motion.div>
</div>
```
Give siblings different offsets (10%, 18%, 26%) for depth.

## Pattern: page progress bar

```tsx
const { scrollYProgress } = useScroll(); // no target = page
const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-primary" />;
```

## Entrance (non-scroll-linked) staples

```tsx
<motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }} />
```
Stagger children with `variants` + `staggerChildren: 0.08` on the parent.

## Pitfalls

- `useScroll` target must be a plain ref on a DOM element that exists at mount.
- Springs on scrubbed values feel laggy if over-damped; stiffness 100–150 / damping 25–35 is the sweet spot.
- Don't mix motion scroll values and GSAP ScrollTrigger pinning on the same element — pick one engine per section.
- `prefers-reduced-motion`: use `useReducedMotion()` and pass static values.
