/**
 * Generates a procedural cinematic frame sequence (a stand-in for an
 * AI-generated clip from Midjourney/Runway/Veo/Kling) that the scroll-scrub
 * demos consume.
 *
 * Outputs:
 *   public/sequences/orb/frame-001.webp … frame-NNN.webp  (web delivery)
 *   .cache/frames/frame-001.png …                          (ffmpeg input)
 *   public/art/art-1.webp … art-6.webp                     (still images for cards/parallax)
 *
 * Run: node scripts/generate-frames.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const FRAME_COUNT = 120;
const W = 1280;
const H = 720;

const seqDir = path.resolve("public/sequences/orb");
const pngDir = path.resolve(".cache/frames");
const artDir = path.resolve("public/art");

const TAU = Math.PI * 2;
const ease = (t) => t * t * (3 - 2 * t);

function orbScene(t) {
  // t in [0,1] — one continuous cinematic move:
  // camera pushes in, orb rises and flares, ring tilts, particles orbit.
  const push = ease(t);
  const orbX = W * (0.5 + 0.18 * Math.sin(t * TAU * 0.75));
  const orbY = H * (0.62 - 0.24 * push);
  const orbR = 60 + 150 * push;
  const flare = 0.25 + 0.75 * ease(Math.max(0, (t - 0.55) / 0.45));
  const ringTilt = 12 + 35 * push;
  const ringRot = t * 360 * 1.5;
  const hue1 = 230 + 40 * t; // deep blue -> violet
  const hue2 = 35; // amber accent

  const particles = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * TAU + t * TAU * (i % 2 ? 1.2 : -0.8);
    const dist = orbR * (1.7 + 0.5 * Math.sin(i * 1.7 + t * TAU));
    const px = orbX + Math.cos(a) * dist;
    const py = orbY + Math.sin(a) * dist * 0.45;
    const pr = 1.2 + 2.2 * Math.abs(Math.sin(i + t * TAU));
    const o = 0.25 + 0.6 * Math.abs(Math.sin(i * 2.3 + t * TAU * 1.5));
    return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${pr.toFixed(1)}" fill="hsl(${hue2} 90% 70%)" opacity="${o.toFixed(2)}"/>`;
  }).join("");

  const stars = Array.from({ length: 70 }, (_, i) => {
    // deterministic pseudo-random star field with slow parallax drift
    const sx = ((i * 733) % W) + 18 * t * ((i % 3) - 1);
    const sy = (i * 397) % H;
    const so = 0.12 + ((i * 31) % 50) / 100;
    return `<circle cx="${sx.toFixed(1)}" cy="${sy}" r="${(0.6 + (i % 3) * 0.5).toFixed(1)}" fill="white" opacity="${so}"/>`;
  }).join("");

  return `
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg" cx="50%" cy="${(62 - 20 * push).toFixed(0)}%" r="85%">
      <stop offset="0%" stop-color="hsl(${hue1} 45% ${(14 + 8 * flare).toFixed(0)}%)"/>
      <stop offset="60%" stop-color="hsl(${hue1 + 15} 50% 8%)"/>
      <stop offset="100%" stop-color="hsl(260 40% 4%)"/>
    </radialGradient>
    <radialGradient id="orb" cx="42%" cy="38%" r="75%">
      <stop offset="0%" stop-color="hsl(${hue2} 95% ${(80 + 15 * flare).toFixed(0)}%)"/>
      <stop offset="45%" stop-color="hsl(${(hue2 + 10).toFixed(0)} 90% 55%)"/>
      <stop offset="100%" stop-color="hsl(${hue1} 80% 35%)"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="hsl(${hue2} 95% 65%)" stop-opacity="${(0.5 * flare + 0.2).toFixed(2)}"/>
      <stop offset="100%" stop-color="hsl(${hue2} 95% 65%)" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="hsl(${hue1} 40% 12%)" stop-opacity="0"/>
      <stop offset="100%" stop-color="hsl(${hue1} 45% 6%)" stop-opacity="0.9"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g>${stars}</g>

  <!-- glow halo -->
  <circle cx="${orbX.toFixed(1)}" cy="${orbY.toFixed(1)}" r="${(orbR * 3.2).toFixed(1)}" fill="url(#glow)"/>

  <!-- back half of ring -->
  <g transform="translate(${orbX.toFixed(1)} ${orbY.toFixed(1)}) rotate(${ringRot.toFixed(1)})">
    <ellipse rx="${(orbR * 1.9).toFixed(1)}" ry="${((orbR * 1.9 * ringTilt) / 100).toFixed(1)}"
      fill="none" stroke="hsl(${hue2} 80% 70%)" stroke-width="3" opacity="0.35"/>
  </g>

  <!-- orb -->
  <circle cx="${orbX.toFixed(1)}" cy="${orbY.toFixed(1)}" r="${orbR.toFixed(1)}" fill="url(#orb)"/>

  <!-- front ring arc -->
  <g transform="translate(${orbX.toFixed(1)} ${orbY.toFixed(1)}) rotate(${(-ringRot * 0.6).toFixed(1)})">
    <ellipse rx="${(orbR * 1.55).toFixed(1)}" ry="${((orbR * 1.55 * ringTilt) / 100).toFixed(1)}"
      fill="none" stroke="hsl(${hue1} 70% 80%)" stroke-width="2.5" opacity="0.6"/>
  </g>

  <g>${particles}</g>
  <rect y="${(H * 0.7).toFixed(0)}" width="${W}" height="${(H * 0.3).toFixed(0)}" fill="url(#floor)"/>

  <!-- subtle film grain via noise rects -->
  <rect width="${W}" height="${H}" fill="black" opacity="${(0.04 + 0.03 * Math.sin(t * 97)).toFixed(3)}"/>
</svg>`;
}

function artScene(i) {
  const hue = [260, 35, 200, 320, 150, 20][i];
  const blobs = Array.from({ length: 5 }, (_, b) => {
    const x = ((b * 173 + i * 97) % 100).toFixed(0);
    const y = ((b * 257 + i * 53) % 100).toFixed(0);
    const r = 18 + ((b * 7 + i * 11) % 30);
    return `<circle cx="${x}%" cy="${y}%" r="${r}%" fill="hsl(${hue + b * 25} 80% ${35 + b * 8}%)" opacity="0.5"/>`;
  }).join("");
  return `
<svg width="960" height="1200" viewBox="0 0 960 1200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(${hue} 50% 12%)"/>
      <stop offset="100%" stop-color="hsl(${hue + 60} 55% 18%)"/>
    </linearGradient>
    <filter id="b"><feGaussianBlur stdDeviation="60"/></filter>
  </defs>
  <rect width="960" height="1200" fill="url(#g)"/>
  <g filter="url(#b)">${blobs}</g>
</svg>`;
}

const pad = (n) => String(n).padStart(3, "0");

await mkdir(seqDir, { recursive: true });
await mkdir(pngDir, { recursive: true });
await mkdir(artDir, { recursive: true });

console.log(`Rendering ${FRAME_COUNT} frames at ${W}x${H}…`);
for (let i = 0; i < FRAME_COUNT; i++) {
  const svg = Buffer.from(orbScene(i / (FRAME_COUNT - 1)));
  const img = sharp(svg);
  await Promise.all([
    img.clone().webp({ quality: 72 }).toFile(path.join(seqDir, `frame-${pad(i + 1)}.webp`)),
    img.clone().png().toFile(path.join(pngDir, `frame-${pad(i + 1)}.png`)),
  ]);
  if ((i + 1) % 20 === 0) console.log(`  ${i + 1}/${FRAME_COUNT}`);
}

console.log("Rendering 6 art stills…");
for (let i = 0; i < 6; i++) {
  await sharp(Buffer.from(artScene(i)))
    .webp({ quality: 78 })
    .toFile(path.join(artDir, `art-${i + 1}.webp`));
}

console.log("Done.");
