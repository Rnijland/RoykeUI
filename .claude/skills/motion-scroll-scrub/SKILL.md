---
name: motion-scroll-scrub
description: Build scroll-scrubbed cinematic heroes from AI-generated video (Midjourney/Runway/Veo/Kling) — canvas frame-sequence scrubbing (Apple AirPods style) or keyframe-optimized video.currentTime scrubbing. Use when the user wants a "movie that plays as you scroll", a scroll-driven video hero, or an Apple-style product story section in Next.js/React.
---

# Scroll-Scrubbed AI Video

Two techniques to map scroll position → video playback. Pick by use case:

| | Frame sequence (canvas) | Video scrub (`currentTime`) |
|---|---|---|
| Quality/smoothness | Ceiling — flawless both directions | Very good IF encoded right |
| Asset weight | 60–150 images (~1–4 MB webp) | One mp4 (3–5× normal size due to `-g 1`) |
| Build effort | More code | Less code |
| Use for | Flagship centerpiece scrubs | Hero backgrounds, quick builds |

Reference implementations: `src/components/royke/scroll-frame-sequence.tsx` and `scroll-video.tsx` in the RoykeUI repo (github.com/Rnijland/RoykeUI) — copy them directly if available.

## Step 1 — Get the footage

Generate a 5–10s clip (Midjourney Video, Runway, Veo, Kling, Sora). Prompt for: slow continuous camera move (push-in/orbit), no cuts, dark or consistent background, no text. One continuous motion reads best when scrubbed.

## Step 2 — Convert with ffmpeg

**To frames (for canvas technique):**
```bash
ffmpeg -i clip.mp4 -vf "scale=1280:-2,fps=24" frames/frame-%03d.webp
```
60–150 frames total is the sweet spot. WebP ~quality 72. AVIF compresses better but decodes slower — test before committing.

**To scrub-optimized mp4 (for video technique):**
```bash
ffmpeg -i clip.mp4 -vf scale=1280:-2 -c:v libx264 -crf 21 \
  -g 1 -pix_fmt yuv420p -movflags +faststart -an scrub.mp4
```
`-g 1` = every frame a keyframe → instant bidirectional seeking (this is THE critical flag; without it backward scrubbing stutters). `+faststart` = moov atom up front. `yuv420p` = Safari/device compatibility. Keep ≤1080p.

## Step 3a — Canvas frame sequence component

Core architecture (full implementation in RoykeUI repo):

```tsx
"use client";
// Layout: wrapper div height = {heightVh}vh (300–500); inside it a
// `sticky top-0 h-screen` div containing a full-bleed <canvas>.

// LOADING — decode off-thread, frame 0 first, then batches of ~10:
const res = await fetch(frameUrl(i));
const bitmap = await createImageBitmap(await res.blob());

// SCRUB LOOP — rAF gated by IntersectionObserver; skip if index unchanged:
const rect = wrapper.getBoundingClientRect();
const progress = clamp(-rect.top / (rect.height - innerHeight), 0, 1);
const index = Math.round(progress * (frameCount - 1));
if (index !== lastIndex && frames[index]) drawFrame(index);

// DRAW — manual cover-fit by cropping the SOURCE rect:
const cr = canvas.width / canvas.height, ir = img.width / img.height;
if (ir > cr) { sw = img.height * cr; sx = (img.width - sw) / 2; sh = img.height; sy = 0; }
else { sh = img.width / cr; sy = (img.height - sh) / 2; sw = img.width; sx = 0; }
ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
```

Rules: canvas backing size = clientSize × min(devicePixelRatio, 2); redraw current frame on resize; `bitmap.close()` on unmount; overlay text goes inside the sticky div above the canvas.

**RSC gotcha:** pass the frame URL pattern as a *template string* (`"/seq/frame-{i}.webp"`), not a function — functions can't cross the server→client boundary in Next.js.

## Step 3b — Video scrub component

Same sticky layout, but with `<video muted playsInline preload="auto">`:

```tsx
// rAF loop — lerp toward target to hide seek latency (≈ GSAP scrub:1):
const target = progress * (video.duration - 0.05);
current += (target - current) * 0.18;
if (Math.abs(video.currentTime - current) > 1/60) video.currentTime = current;
```

GSAP alternative: `gsap.to(video, { currentTime: video.duration, ease: "none", scrollTrigger: { trigger: wrapper, start: "top top", end: "bottom bottom", scrub: 1 } })` — wait for `loadedmetadata` first.

**iOS unlock:** seeking only works after a muted play/pause cycle triggered by a touch event:
```tsx
const unlock = () => { video.play().then(() => video.pause()).catch(() => {}); };
window.addEventListener("touchstart", unlock, { once: true, passive: true });
```

## Pitfalls

- Forgetting `-g 1` → "works scrolling down, janky scrolling up".
- Driving with raw `scroll` events instead of rAF → missed/duplicate frames.
- CSS-stretching the canvas instead of sizing the backing store → blurry.
- Letting frames lazy-load on demand → white flashes; preload in batches.
- `prefers-reduced-motion`: offer a static poster frame instead.
- Firefox is the slowest at video seeking — test there; frame sequence is safer.
