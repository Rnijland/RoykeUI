<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# RoykeUI — Motion Lab

A lab of scroll-cinematic techniques (motionsites.ai genre) plus a reusable motion
component library and portable Claude Code skills.

- **Stack:** Next.js 16 (App Router, Turbopack) · Tailwind 4 (CSS-first config in
  `src/app/globals.css`, no tailwind.config) · shadcn (manually vendored in
  `src/components/ui`) · GSAP/@gsap/react · motion (`motion/react`) · Lenis · R3F/drei.
- **Component library:** `src/components/royke/` — self-contained motion primitives.
  Keep them dependency-light and copy-paste portable; that is their purpose.
- **Demos:** `src/app/demos/<slug>/page.tsx`, indexed by `src/lib/demos.ts` (add new
  demos there too). Each demo ends with a `<DemoExplainer>` documenting the technique.
- **Skills:** `.claude/skills/motion-*` — when a technique here changes materially,
  update the matching skill so local Claude Code sessions stay accurate.
- **Assets:** committed under `public/` (sequences, video, art); regenerate with
  `node scripts/generate-frames.mjs` then `node scripts/frames-to-video.mjs`
  (procedural — no AI services needed). `.cache/` is the ffmpeg input, ignored.
- **Conventions:** animation components are `"use client"`; GSAP work goes through
  `useGSAP({ scope })`; one scroll engine per section; only animate
  transform/opacity/filter; scrubbed tweens use `ease: "none"`.
- **Verify:** `pnpm build` (type-checks + prerenders all routes) and `pnpm lint`.
