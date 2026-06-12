---
name: motion-site-builder
description: Plan and assemble a scroll-cinematic "motion website" (motionsites.ai / awwwards style) in Next.js + Tailwind 4 — choose the right technique per section, structure the page, and compose the RoykeUI motion components. Use this FIRST when the user asks for a motion site, cinematic landing page, or scroll-driven storytelling site; it routes to the specialized skills.
---

# Motion Site Builder (start here)

You are building a scroll-cinematic landing page. This skill is the director: pick techniques per section, then pull the specialized skill for each.

## Stack baseline

Next.js (App Router) + Tailwind 4 + shadcn. Add per need: `gsap @gsap/react lenis` (choreography), `motion` (React-idiomatic sections), `three @react-three/fiber @react-three/drei` (real-time 3D). Components from the RoykeUI library (github.com/Rnijland/RoykeUI, `src/components/royke/`) can be copied in directly — they're self-contained.

## Decision table — technique per section

| Section need | Technique | Skill |
|---|---|---|
| Cinematic hero, "movie plays as you scroll" | Frame-sequence or video scrub | motion-scroll-scrub |
| Pinned multi-layer scene, clip reveals, scrubbed choreography | GSAP ScrollTrigger timeline | motion-gsap-scrolltrigger |
| Headline reveals (lines/words/chars) | GSAP SplitText | motion-gsap-scrolltrigger |
| Horizontal gallery/panels | GSAP pin (universal) or pure CSS (progressive) | motion-gsap-scrolltrigger / motion-css-scroll-driven |
| Card deck stacking over itself | motion sticky stack | motion-react-sections |
| Parallax images, zoom heroes, progress bar | motion hooks (or pure CSS if non-critical) | motion-react-sections / motion-css-scroll-driven |
| Simple reveals at zero JS cost | CSS `animation-timeline` | motion-css-scroll-driven |
| Interactive real-time 3D object | R3F ScrollControls | motion-three-scroll |

Engine rule: **one scroll engine per section** (don't pin the same element with GSAP and motion). Site-wide: Lenis smooth scroll wired into GSAP's ticker if GSAP is used anywhere.

## Page architecture that works

1. **Hero (the hook):** scrubbed video/frames or pinned GSAP scene, 300–500vh wrapper. The first frame must paint instantly (preload frame 0 / poster).
2. **Statement:** big SplitText line-reveal typography on generous whitespace.
3. **Story sections (2–4):** alternate techniques — sticky card stack, horizontal panels, parallax collage. Vary rhythm: a pinned section then a normal-flow section; back-to-back pins feel exhausting.
4. **Social proof:** marquee (pure CSS, duplicated content translating -50%).
5. **Finale/CTA:** something kinetic but short — char-scrubbed headline, 3D flare.

## AI asset workflow

1. Generate clip(s): Midjourney Video / Runway / Veo / Kling — prompt for one slow continuous camera move, no cuts, consistent palette. 5–10s.
2. Convert: frames `ffmpeg -i in.mp4 -vf "scale=1280:-2,fps=24" frame-%03d.webp` or scrub-mp4 with `-g 1` (see motion-scroll-scrub).
3. Stills for cards/parallax: Midjourney images, same palette, exported ~1200px webp.
4. Placeholder while waiting on art: generate procedural frames/gradients (see RoykeUI `scripts/generate-frames.mjs` — sharp renders SVG scenes to webp; no external assets needed).

## Quality bar (what separates motion sites from gimmicks)

- Scrub feels 1:1: scroll distance ≈ travel distance; `ease: "none"` on scrubbed tweens.
- Nothing janks: only transform/opacity/filter animated; canvas/video work in rAF; decode off-thread.
- It degrades: `prefers-reduced-motion` → static layout; CSS timelines behind `@supports`; SSR renders real content (overlay text is normal DOM, not canvas).
- Dark, high-contrast art direction with ONE accent color reads as "cinematic" far more than effect quantity.
- Type does the heavy lifting: oversized tracking-tight headlines + masked line reveals = 80% of the feel.
