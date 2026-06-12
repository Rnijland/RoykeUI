---
name: motion-gsap-scrolltrigger
description: Build award-site scroll choreography with GSAP ScrollTrigger in Next.js/React — pinned scenes, scrubbed timelines, SplitText line reveals, horizontal scroll sections, and Lenis smooth scrolling. Use for complex scroll storytelling, pinning, or when the user asks for "awwwards style" animations.
---

# GSAP ScrollTrigger Motion Sections

GSAP is 100% free since 3.13 (Webflow acquisition) — including formerly-paid plugins: SplitText, MorphSVG, DrawSVG, ScrollSmoother. Everything ships in the `gsap` npm package.

```bash
pnpm add gsap @gsap/react lenis
```

Reference implementations: `src/components/royke/{text-reveal,horizontal-scroll,smooth-scroll}.tsx` and `src/app/demos/gsap/page.tsx` in the RoykeUI repo (github.com/Rnijland/RoykeUI).

## React/Next.js rules (non-negotiable)

1. Every animated component is `"use client"`.
2. Always use `useGSAP` from `@gsap/react`, never raw `useEffect` — it auto-reverts tweens/ScrollTriggers on unmount (critical with fast refresh and route changes):

```tsx
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, useGSAP);

const ref = useRef<HTMLDivElement>(null);
useGSAP(() => {
  // selectors here are scoped to ref — ".panel" only matches descendants
}, { scope: ref });
```

3. Event handlers created inside useGSAP must use `contextSafe()`.

## Pattern: pinned scrubbed scene (the flagship move)

One timeline, multiple layers, positioned offsets:

```tsx
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: ref.current,
    start: "top top",
    end: "+=150%",        // pin for 1.5 viewport heights of scroll
    scrub: 1,             // 1 = smoothed scrub (catch-up over ~1s)
    pin: true,
    anticipatePin: 1,
  },
});
tl.to(".bg", { scale: 1.25, ease: "none" }, 0)
  .to(".title", { yPercent: -40, opacity: 0, ease: "none" }, 0)
  .fromTo(".reveal",
    { clipPath: "inset(45% 35% 45% 35% round 16px)" },
    { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0.15)
  .from(".caption", { opacity: 0, y: 40 }, 0.6);
```

Use `ease: "none"` on scrubbed tweens — the scrollbar IS the easing.

## Pattern: SplitText reveals

```tsx
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(SplitText);

const split = SplitText.create(el, { type: "lines", mask: "lines" }); // mask = built-in overflow clip
gsap.from(split.lines, {
  yPercent: 110, stagger: 0.08, duration: 0.9, ease: "power3.out",
  scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" },
});
// cleanup: return () => split.revert()  (inside useGSAP)
```

Variants: `type: "words"` with `opacity: 0, y: 30` stagger 0.04; `type: "chars"` with `scrub: true` for scroll-tied typing. Split AFTER fonts load (`document.fonts.ready`) if you see wrong line breaks.

## Pattern: horizontal scroll section

```tsx
const distance = () => track.scrollWidth - window.innerWidth;
gsap.to(track, {
  x: () => -distance(),
  ease: "none",
  scrollTrigger: {
    trigger: container, start: "top top",
    end: () => `+=${distance()}`,   // scroll distance == travel → feels 1:1
    scrub: 1, pin: true, invalidateOnRefresh: true,
  },
});
```
Track markup: `flex w-max h-screen` inside `overflow-hidden` container; panels `shrink-0 w-screen` (or fixed widths).

## Lenis smooth scroll (the standard pairing)

ONE rAF loop — drive Lenis from GSAP's ticker, never run both:

```tsx
"use client";
import { ReactLenis, type LenisRef } from "lenis/react";

const lenisRef = useRef<LenisRef>(null);
useEffect(() => {
  const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
  lenisRef.current?.lenis?.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(update);
  gsap.ticker.lagSmoothing(0);
  return () => gsap.ticker.remove(update);
}, []);

return <ReactLenis root options={{ autoRaf: false, lerp: 0.12 }} ref={lenisRef}>{children}</ReactLenis>;
```

## Pitfalls

- Pinned element inside a `transform`ed ancestor breaks pinning — keep pin targets out of transformed containers.
- Multiple ScrollTriggers created out of document order: set `refreshPriority` or create them top-to-bottom.
- Images loading after ScrollTrigger measures → wrong positions: call `ScrollTrigger.refresh()` on load, or set explicit aspect ratios (best).
- `scrub: true` (no smoothing) feels harsh; `scrub: 1` almost always reads better.
- Respect `prefers-reduced-motion`: `gsap.matchMedia()` lets you branch animations.
