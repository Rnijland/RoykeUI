/**
 * Encodes the generated PNG frames into a scroll-scrub-optimized mp4.
 *
 * The critical flags (the same ones you'd use on a Midjourney/Runway export):
 *   -g 1                 every frame is a keyframe -> instant bidirectional seeking
 *   -movflags +faststart moov atom up front -> progressive load
 *   -pix_fmt yuv420p     maximum browser/device compatibility
 *
 * Run: node scripts/frames-to-video.mjs   (after generate-frames.mjs)
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import ffmpeg from "ffmpeg-static";

const input = path.resolve(".cache/frames/frame-%03d.png");
const outDir = path.resolve("public/video");
const output = path.join(outDir, "orb-scrub.mp4");

if (!existsSync(path.resolve(".cache/frames/frame-001.png"))) {
  console.error("No frames found — run `node scripts/generate-frames.mjs` first.");
  process.exit(1);
}

execFileSync("mkdir", ["-p", outDir]);

execFileSync(
  ffmpeg,
  [
    "-y",
    "-framerate", "30",
    "-i", input,
    "-vf", "scale=1280:-2",
    "-c:v", "libx264",
    "-crf", "21",
    "-g", "1",
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    "-an",
    output,
  ],
  { stdio: "inherit" }
);

console.log(`\nWrote ${output}`);
