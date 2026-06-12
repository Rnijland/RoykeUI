# CONTEXT — Session Handoff

> For Claude: read this first, then README.md and AGENTS.md. This file records
> what was built in the initial cloud session (June 2026), the decisions behind
> it, and what's next. Update it when major milestones land.

## Mission

Crack the techniques behind scroll-cinematic "motion websites" (the
motionsites.ai / awwwards genre), turn them into working demos, extract a
reusable component library (**RoykeUI**), and encode the knowledge as portable
Claude Code skills. Owner: Royke (Devdev@wearevirtuo.com). Usual stack:
Next.js 16 / Tailwind 4 / shadcn / Aceternity-style kits.

## State as of this handoff — DONE

- Full Next.js 16.2 (Turbopack) + Tailwind 4.3 + shadcn app, builds clean
  (`pnpm build`), lints clean, all 7 routes prerender statically.
- **Six technique demos** under `/demos/*` (frame-sequence, video-scrub,
  css-scroll, gsap, motion, three) — indexed in `src/lib/demos.ts`, each with
  a "How it works" explainer.
- **Component library** `src/components/royke/` — 9 motion primitives
  (see README table). Self-contained and copy-paste portable by design.
- **Six skills** in `.claude/skills/` — `motion-site-builder` is the
  director/entry point; five specialists under it. These auto-load in any
  session opened in this repo; copy to `~/.claude/skills/` to make global.
- **Procedural asset pipeline** — `scripts/generate-frames.mjs` (sharp
  renders an SVG "cinematic orb" scene → 120 webp frames + 6 art stills) and
  `scripts/frames-to-video.mjs` (ffmpeg-static → all-keyframe scrub mp4).
  Assets are committed under `public/`; `.cache/` is ffmpeg input, ignored.

## Key technical decisions (don't relearn these)

1. **Video scrubbing requires `ffmpeg -g 1`** (keyframe every frame) or
   backward scrolling stutters. `+faststart`, `yuv420p`, ≤1080p, keep clips
   5–10s. iOS needs muted/playsinline + touch-triggered play/pause to unlock
   seeking.
2. **Frame sequences are the quality ceiling**: fetch→blob→`createImageBitmap`
   (off-thread decode), batch preload (frame 0 first), rAF loop gated by
   IntersectionObserver, skip redraw when quantized index unchanged, manual
   cover-fit via source-rect crop.
3. **RSC boundary**: props crossing server→client must be serializable —
   that's why `ScrollFrameSequence` takes a `"frame-{i}.webp"` template
   string, not a function.
4. **One scroll engine per section.** Lenis is driven from GSAP's ticker
   (single rAF loop — see `smooth-scroll.tsx`); never run both loops.
5. **GSAP is fully free since 3.13** incl. SplitText (use `mask: "lines"`).
   All GSAP work goes through `useGSAP({ scope })` for auto-cleanup.
6. **CSS scroll-driven animations** (demo 03) are progressive enhancement
   behind `@supports (animation-timeline: view())` — Firefox still lacks them.
   Named view-timelines (`view-timeline: --x` on tall wrapper, sticky child
   animates against it) replicate GSAP pinning in pure CSS.
7. **R3F**: `next/dynamic` + `ssr: false` always; `@types/three` required for
   the build; `scroll.range(start, len)` slices the scrollbar into acts.
8. shadcn was **vendored manually** (`src/components/ui/`) because the cloud
   sandbox couldn't reach ui.shadcn.com — locally you can use the CLI again:
   `pnpm dlx shadcn@latest add <component>`.

## Known gaps / first things to do locally

- **Nothing has been visually verified** — the cloud sandbox had no browser.
  Run `pnpm dev`, ride all six demos, and tune by eye. The feel constants:
  lerp `0.18` in `scroll-video.tsx`, `scrub: 1` values in gsap demo,
  scale `0.92`/brightness `0.5` in `sticky-card-stack.tsx`, spring
  stiffness/damping in motion components, `damping: 0.18` in the three scene.
- The procedural orb sequence is a placeholder — replace with a real AI clip
  (Midjourney Video / Runway / Veo / Kling; prompt for ONE slow continuous
  camera move, no cuts). Conversion recipes: README bottom section.
- Git: the initial cloud session could NOT push (GitHub app lacked write
  access). If this clone came from `roykeui.bundle`, set the remote and push:
  `git remote set-url origin https://github.com/Rnijland/RoykeUI.git`.

## Roadmap (agreed direction: grow the UI kit)

Candidate next components/sections, roughly prioritized:
- [ ] Sticky text-mask reveal (text clipped by image / image clipped by text)
- [ ] Bento grid section with staggered entrance + hover depth (Aceternity-style)
- [ ] Scroll-snapped fullscreen "chapters" with View Transitions between routes
- [ ] WebGPU/TSL particle hero (R3F v10 alpha has WebGPURenderer)
- [ ] Cursor-reactive 3D (pointer parallax on the three scene)
- [ ] Before/after image comparison scrubber
- [ ] Number counters / stat tickers tied to view()
- [ ] `prefers-reduced-motion` audit across all royke components
- [ ] A `/kit` showcase route rendering every royke component with usage code

Process per technique (established last session): build demo → extract
component to `src/components/royke/` → register in `src/lib/demos.ts` →
update/add the matching `.claude/skills/motion-*` skill → `pnpm build && pnpm lint`.
