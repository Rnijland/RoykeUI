# RoykeUI — Motion Lab

A laboratory for **scroll-cinematic websites** (the [motionsites.ai](https://motionsites.ai/) / awwwards genre): six working techniques, a reusable component library, and Claude Code skills that teach any session how to rebuild them.

Stack: **Next.js 16 · Tailwind 4 · shadcn · GSAP 3.15 · motion 12 · Lenis · React Three Fiber 9**.

```bash
pnpm install
pnpm dev          # demos at localhost:3000
```

Demo assets are committed, so it runs out of the box. To regenerate them:

```bash
node scripts/generate-frames.mjs    # 120 webp frames + art stills (procedural, via sharp)
node scripts/frames-to-video.mjs    # scrub-optimized mp4 (ffmpeg -g 1)
```

## The six techniques

| # | Demo | Technique | Component |
|---|---|---|---|
| 01 | `/demos/frame-sequence` | AI video → frames → pinned canvas, one frame per scroll position (Apple AirPods style) | `ScrollFrameSequence` |
| 02 | `/demos/video-scrub` | One mp4 with a keyframe every frame (`ffmpeg -g 1`), scrubbed via `video.currentTime` | `ScrollVideo` |
| 03 | `/demos/css-scroll` | Pure CSS `animation-timeline: scroll()/view()` — reveals, parallax, horizontal gallery, zero JS | `globals.css` |
| 04 | `/demos/gsap` | ScrollTrigger pinning, scrubbed timelines, SplitText reveals, horizontal panels, Lenis | `TextReveal`, `HorizontalScroll`, `SmoothScroll` |
| 05 | `/demos/motion` | motion.dev `useScroll`/`useTransform`/`useSpring` — zoom hero, sticky card deck, parallax collage | `StickyCardStack`, `ParallaxLayer`, `ScrollProgress` |
| 06 | `/demos/three` | React Three Fiber + drei `ScrollControls` — scroll drives a live 3D scene | `app/demos/three/scene.tsx` |

## The component library — `src/components/royke/`

Self-contained, copy-paste-able into any Next.js + Tailwind 4 project:

- `ScrollFrameSequence` — canvas frame scrubber (ImageBitmap decode, batched preload, cover-fit, IO-gated rAF)
- `ScrollVideo` — currentTime scrubber with lerp smoothing and iOS seek unlock
- `SmoothScroll` — Lenis driven from GSAP's ticker (the canonical single-rAF wiring)
- `TextReveal` — GSAP SplitText line/word/char reveals, optional scrub
- `HorizontalScroll` — pinned vertical→horizontal section
- `StickyCardStack` — receding card deck (motion)
- `ParallaxLayer` — drift wrapper (motion)
- `Marquee` — seamless CSS marquee, server-renderable
- `ScrollProgress` — spring-smoothed page progress bar

## The skills — `.claude/skills/`

Portable knowledge for Claude Code sessions. Copy any of them to `~/.claude/skills/` to use across projects:

- **`motion-site-builder`** — the director: technique-per-section decision table, page architecture, AI asset workflow, quality bar. *Start here.*
- **`motion-scroll-scrub`** — AI video → scroll scrubbing (both variants), ffmpeg recipes, iOS pitfalls
- **`motion-gsap-scrolltrigger`** — pinning, SplitText, horizontal scroll, useGSAP rules, Lenis wiring
- **`motion-css-scroll-driven`** — zero-JS scroll timelines, named view-timelines, `@supports` strategy
- **`motion-react-sections`** — the motion.dev hook patterns
- **`motion-three-scroll`** — R3F ScrollControls scenes in Next.js

## Using your own AI footage

1. Generate a 5–10s clip (Midjourney Video, Runway, Veo, Kling): one slow continuous camera move, no cuts.
2. Frames: `ffmpeg -i clip.mp4 -vf "scale=1280:-2,fps=24" public/sequences/mine/frame-%03d.webp`
3. Or scrub-mp4: `ffmpeg -i clip.mp4 -vf scale=1280:-2 -c:v libx264 -crf 21 -g 1 -pix_fmt yuv420p -movflags +faststart -an public/video/mine.mp4`
4. Point `ScrollFrameSequence` / `ScrollVideo` at the new files. Done.
