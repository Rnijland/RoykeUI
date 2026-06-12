---
name: motion-css-scroll-driven
description: Zero-JavaScript scroll animations with CSS animation-timeline scroll()/view() — progress bars, viewport-entry reveals, parallax, and pinned horizontal galleries in pure CSS. Use for performance-critical scroll effects, simple reveals/parallax, or when the user wants scroll animations without shipping animation JS.
---

# CSS Scroll-Driven Animations

The browser animates on the compositor — zero JS bundle, zero main-thread cost. Support (mid-2026): Chrome/Edge 115+, Safari 26+; **Firefox still flag-gated**. Always progressive-enhance behind `@supports`; design the static fallback first. For must-work-everywhere choreography use GSAP instead (see motion-gsap-scrolltrigger skill).

Reference implementation: `src/app/globals.css` + `src/app/demos/css-scroll/page.tsx` in the RoykeUI repo (github.com/Rnijland/RoykeUI).

## The two timelines

- `animation-timeline: scroll(root)` — progress = scroll position of a container (root = the page).
- `animation-timeline: view()` — progress = the element's own journey across the viewport. `animation-range` picks the slice.

All effects are normal `@keyframes` with the timeline swapped in:

```css
@supports (animation-timeline: view()) {
  /* Page progress bar */
  .progress {
    transform-origin: left;
    animation: grow-x linear both;
    animation-timeline: scroll(root);
  }

  /* Rise in while entering the viewport (replaces IntersectionObserver) */
  .rise {
    animation: rise linear both;
    animation-timeline: view();
    animation-range: entry 0% entry 80%;  /* only during entry */
  }

  /* Parallax drift across the whole crossing */
  .parallax {
    animation: drift linear both;
    animation-timeline: view();
    animation-range: cover 0% cover 100%;
  }
}
@keyframes grow-x { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes rise { from { opacity: 0; transform: translateY(4rem); } to { opacity: 1; transform: none; } }
@keyframes drift { from { transform: translateY(15%); } to { transform: translateY(-15%); } }
```

Parallax image recipe: container `overflow-hidden rounded-2xl`; image wrapper gets `.parallax` plus `scale-y-[1.35]` (the overscan hides the drift edges).

## Pinned horizontal gallery — pure CSS

The CSS equivalent of a GSAP pinned horizontal section. A tall wrapper exposes a *named* view timeline; the sticky inner track animates against it (named timelines are visible to descendants):

```css
@supports (animation-timeline: view()) {
  .gallery { view-timeline: --gallery block; }
  .gallery-track {
    animation: slide-x linear both;
    animation-timeline: --gallery;
    animation-range: contain 0% contain 100%;
  }
}
@keyframes slide-x { to { transform: translateX(calc(-100% + 100vw)); } }
```

```html
<section class="gallery relative h-[300vh]">
  <div class="sticky top-0 flex h-screen items-center overflow-hidden">
    <div class="gallery-track flex w-max gap-6">…panels…</div>
  </div>
</section>
```

## animation-range cheat sheet

- `entry 0% entry 100%` — while entering the viewport
- `exit 0% exit 100%` — while leaving
- `cover 0% cover 100%` — entire crossing (first pixel in → last pixel out)
- `contain 0% contain 100%` — while fully visible (use for sticky/pinned tricks)

## Unsupported-browser notice pattern

```css
.unsupported-note { /* visible by default */ }
@supports (animation-timeline: view()) { .unsupported-note { display: none; } }
```

## Pitfalls

- `animation-duration` is ignored but Firefox's (flagged) impl wants a non-`auto` value — `animation: name linear both;` shorthand is safe.
- `both` fill mode matters: without it elements snap to unanimated state outside the range.
- Tailwind 4: put these in `globals.css`; utility classes can't express timelines cleanly.
- Don't animate layout properties; stick to transform/opacity (compositor-friendly).
- `prefers-reduced-motion`: wrap the `@supports` block in the media query, or the keyframes resolve to nothing.
