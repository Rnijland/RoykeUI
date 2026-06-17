# Interactive Labs — Batch 1 Design Spec

Date: 2026-06-17
Status: Approved (design); ready for implementation plan.

## Purpose

Grow RoykeUI toward an **Awwwards-level interactive component library** (the
Aceternity / motionsites.ai genre). Components are **general and themeable** —
easy to specialize per client later — and showcased Aceternity-style: each gets
its own lab page with live variants and usage code.

This is the first of several batches. Keep momentum; ship 3 strong, reusable
interactive components.

## Showcase model (approved)

- New **`/labs`** section, parallel to (separate from) the scroll-technique `/demos`.
- `/labs` index page lists every interactive component.
- `/labs/<slug>` page per component, built on a small **`LabShell`** (header +
  "how it works" + a **variant switcher** so one page can show multiple looks,
  e.g. Netflix-row vs Apple-coverflow).
- `src/lib/labs.ts` registry mirrors `src/lib/demos.ts`.
- Demo skin: the kit's existing **dark studio** theme (near-black, refined
  accent) — no re-theming needed.

## First batch (3 components)

### 1. TiltCard (Fey-style interactive card)
Pointer-tracked 3D tilt + a cursor-following spotlight/glare + parallax content
layers that lift on hover.

```ts
interface TiltCardProps {
  children: React.ReactNode;
  intensity?: number;     // max tilt in degrees (default ~10)
  glare?: boolean;        // cursor-following spotlight highlight (default true)
  className?: string;
}
// Layered parallax content:
interface TiltCardLayerProps {
  children: React.ReactNode;
  depth?: number;         // how far it lifts/parallaxes (px), default 0
  className?: string;
}
```
Tech: `motion/react` `useMotionValue`/`useSpring`, `rotateX`/`rotateY` from
pointer position, `perspective` on the wrapper. Glare = a radial-gradient layer
positioned from the same pointer values. Reduced-motion → flat, no tilt/glare.

### 2. MediaCarousel (Netflix / Apple slider)
Draggable horizontal slider with momentum + snap and optional arrow controls.

```ts
interface MediaCarouselProps {
  children: React.ReactNode[];   // one slide per child
  variant?: "row" | "coverflow"; // Netflix hover-expand | Apple-TV tilt (default "row")
  gap?: number;                  // px between slides
  snap?: boolean;                // snap to slides (default true)
  controls?: boolean;            // arrow buttons (default true)
  className?: string;
}
```
Tech: `motion/react` `drag="x"` with `dragConstraints` + `dragMomentum`; CSS
scroll-snap as the progressive-enhancement fallback. `"row"` scales/peeks the
hovered slide; `"coverflow"` tilts slides by distance from center. Keyboard:
arrows move focus/scroll. Reduced-motion → instant slide changes, no momentum.

### 3. PathMorph (SVG path morphing)
Smoothly morph between SVG paths on a trigger — icon transitions, blob shapes,
creative click reveals.

```ts
interface PathMorphProps {
  paths: string[];                       // SVG `d` strings (normalized point count)
  trigger?: "click" | "hover" | "auto";  // default "click"
  duration?: number;                     // seconds (default 0.6)
  loop?: boolean;                        // cycle through paths on "auto" (default false)
  fill?: string;
  stroke?: string;
  viewBox?: string;                      // default "0 0 100 100"
  className?: string;
}
```
Tech: `motion/react` animates the `d` attribute (interpolates between paths that
share point structure — enough for a curated shape/icon set, the primary use
case). Arbitrary-structure morphing via `flubber` is a documented future opt-in,
NOT in this batch. Reduced-motion → snaps between states, no tween.

## Production bar (every component)

`"use client"`, fully typed + JSDoc, accepts `className` (via `cn()`), honors
`prefers-reduced-motion` (degrade to final/instant state), SSR-safe (no
`window`/`document` at module scope), animate only transform/opacity/filter,
self-contained and copy-paste portable.

## File layout (all additive)

```
src/components/royke/
  tilt-card.tsx          NEW (exports TiltCard + TiltCardLayer)
  media-carousel.tsx     NEW
  path-morph.tsx         NEW
  index.ts               EDIT: add exports (additive)
src/lib/labs.ts          NEW registry
src/components/lab-shell.tsx   NEW (LabHeader + LabExplainer + VariantSwitcher)
src/app/labs/page.tsx          NEW lab index
src/app/labs/tilt-card/page.tsx
src/app/labs/media-carousel/page.tsx
src/app/labs/path-morph/page.tsx
```

## Standing rules

- **Never modify existing `royke/` components** — fork a copy if a change is
  ever needed. These are all new.
- Components themeable via props; dark studio skin is just the demo default.

## Out of scope (this batch)

- Magnetic/cursor-FX components (next batch), `flubber` arbitrary morphing, a
  combined flagship "experience" page (comes once enough labs exist).

## Verification

`pnpm build` + `pnpm lint`; ride each lab page; toggle OS reduced-motion and
confirm each component settles to a clean static/instant state.

## Build order (suggested)

1. `lib/labs.ts` + `lab-shell.tsx` + `/labs` index (scaffold).
2. TiltCard (+ TiltCardLayer) + its lab page.
3. MediaCarousel (both variants) + its lab page.
4. PathMorph + its lab page (with a small curated shape set to demo).
5. Add exports to `index.ts`; `pnpm build && pnpm lint`.
6. New `motion-interactive-labs` skill capturing the patterns (tilt math, drag
   slider, path interpolation) — optional, can fold into existing skills.
