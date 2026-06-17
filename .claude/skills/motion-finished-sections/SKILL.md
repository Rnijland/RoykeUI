---
name: motion-finished-sections
description: Build finished, content-ready page SECTIONS on top of the RoykeUI motion primitives — cinematic heroes, bento feature/practice grids, and mix-blend text-mask statement moments. Use when the user wants production sections (not raw scroll mechanics) for a real client site, especially restrained/editorial brands like law firms or professional services.
---

# Motion Finished Sections

The other `motion-*` skills teach scroll *mechanics*. This one is about
assembling them into **finished, content-ready sections** you can ship on a
client site — with the production bar a real project needs.

Components live in `src/components/royke/`: `CinematicHero`, `TextMaskReveal`,
`BentoGrid` + `BentoCard`. They are generic; brand flavour belongs in the page.

## The production bar (every section component)

1. `"use client"`, fully typed, JSDoc on the props interface.
2. Accept `className` (merged via `cn()`); forward sensible DOM props.
3. Honor `prefers-reduced-motion` → degrade to the **instant final state**,
   never break. Use `useReducedMotion()` from `motion/react`.
4. SSR-safe: no `window`/`document` at module scope; guard browser APIs.
5. Restrained, elegant **defaults**; expose intensity/layout via props.
6. Animate only `transform / opacity / filter / clip-path`. Scrubbed tweens
   use `ease: "none"`.
7. Self-contained and copy-paste portable.

## Reuse, don't fork-by-accident

Compose existing primitives by import — that does NOT modify them.
`CinematicHero` reuses `TextReveal` for its headline. If you genuinely need a
*behavioural* change to an existing primitive, **copy it under a new name**;
never edit the original (a working component is a safe fallback).

## CinematicHero

Content-ready hero. `media` slot takes a `<video>`/`<img>` or a scrub primitive
(`ScrollVideo`/`ScrollFrameSequence`). `layout="editorial"` (content on a
constrained grid, directional brand scrim) vs `"immersive"` (centered over an
even scrim). Headline goes through `TextReveal` — but render plain text when
`useReducedMotion()` is true, since `TextReveal` always animates. Backdrop
parallax is desktop-feel and auto-off under reduced motion; keep the media
`scale-110` so the drift never reveals an edge.

## TextMaskReveal — the mix-blend technique

Media visible *through* a giant headline, while the text stays **real,
selectable, accessible DOM text** in any font. This beats `background-clip:text`
(image-only) and SVG masks (font-rendering pain) — and it supports live video.

The recipe (this is the part worth remembering):

- Wrap in a block with `isolation: isolate` so the blend only composites against
  the media inside it, not the page behind.
- Media fills the block (`absolute inset-0`, `object-cover`), decorative.
- A **full-cover** layer above it holds the text. That layer's solid `background`
  is the section/page color; the text glyph `color` is the opposite end.
- Blend mode by tone:
  - **dark page** → overlay `background: #000`-ish, text white, `mix-blend-mode: multiply`
    (multiply with black = page color; multiply with white = the media → letters).
  - **light page** → overlay `background: #fff`-ish, text black, `mix-blend-mode: screen`
    (screen with white = page color; screen with black = the media → letters).
- The full-cover layer must cover the WHOLE block, not just the text box, or the
  media leaks above/below the line.

Use it at most once per page — a quiet accent, never the message.

## BentoGrid + BentoCard

Practice/feature gateway. Six cards fill a tidy 3×3 when one is
`span="feature"` (2×2). Stagger the entrance with parent `variants` +
`staggerChildren` and child `variants` (children inherit the parent's
`whileInView` label) — and simply don't set the animate props when reduced
motion is on. Hover lift via `whileHover={{ y: -6 }}` (NOT a CSS
`hover:-translate-y`, which fights motion's transform control); image zoom via a
separate `group-hover:scale-105` element; brand keyline via `hover:ring-2`
(box-shadow, no transform conflict). Card radius 6–8px — precise, not bubbly.

## Restrained-brand defaults (law firms / professional services)

For editorial/authority brands (see the FOSRLAW demo at `/demos/law-firm`):

- **Light canvas dominant**; dark only for hero overlays, proof bands, footer.
  Scope a light theme with a `[data-theme="…"]` block in `globals.css` that
  overrides the token CSS variables — don't fight the global dark theme.
- One brand color anchor; reserve gold strictly for ranking/proof accents.
- Motion "quietly cinematic, not theatrical": short distances, slow easing, no
  scroll-hijacking, no dramatic char-splitting that hurts readability.
- A restrained serif (e.g. Cormorant Garamond) for select large headings only;
  robust sans for everything else.

## Verify

`pnpm build` (types + prerender) and `pnpm lint`. Then ride the page and toggle
the OS "reduce motion" setting — confirm all sections settle to a clean static
state with no breakage.
