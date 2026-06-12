import type { Metadata } from "next";

import { DemoExplainer, DemoHeader } from "@/components/demo-shell";
import { ScrollFrameSequence } from "@/components/royke/scroll-frame-sequence";
import { TextReveal } from "@/components/royke/text-reveal";

export const metadata: Metadata = {
  title: "Frame-Sequence Scrub — RoykeUI Motion Lab",
};

export default function FrameSequenceDemo() {
  return (
    <main>
      <DemoHeader slug="frame-sequence" />

      <ScrollFrameSequence
        frameCount={120}
        frameSrc="/sequences/orb/frame-{i}.webp"
        heightVh={400}
      >
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-5xl font-semibold tracking-tight drop-shadow-lg md:text-7xl">
            Scroll the movie.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/70 drop-shadow">
            120 WebP frames on a pinned canvas — your scrollbar is the playhead.
          </p>
        </div>
      </ScrollFrameSequence>

      <section className="mx-auto max-w-3xl px-6 py-32">
        <TextReveal as="h2" className="text-3xl font-semibold tracking-tight md:text-4xl">
          This is the Apple technique — and it works with AI video.
        </TextReveal>
        <p className="mt-6 text-lg text-muted-foreground">
          Generate a 5–10 second cinematic clip with Midjourney Video, Runway, Veo or
          Kling, explode it into frames with ffmpeg, and you have an awwwards-grade
          hero for the cost of a prompt. The sequence above was generated
          procedurally by <code className="font-mono text-sm">scripts/generate-frames.mjs</code> so
          the repo works out of the box — swap in your own frames and nothing else changes.
        </p>
      </section>

      <DemoExplainer slug="frame-sequence">
        <p>
          A wrapper div is 400vh tall; inside it a <code>position: sticky</code> canvas
          pins to the viewport. A rAF loop converts the wrapper&apos;s scroll progress to a
          frame index and draws that frame — skipping the draw entirely when the index
          hasn&apos;t changed.
        </p>
        <p>
          Frames are fetched as blobs and decoded with <code>createImageBitmap()</code>,
          which happens off the main thread — no decode jank mid-scroll. Frame 0 loads
          first so the section paints immediately, then the rest stream in batches of 10.
          Cover-fit is computed by cropping the <em>source</em> rect, like CSS{" "}
          <code>object-fit: cover</code>.
        </p>
        <p>
          To use your own AI clip: <code>ffmpeg -i clip.mp4 -vf scale=1280:-2
          frames/frame-%03d.webp</code> — 60–150 frames is the sweet spot.
        </p>
      </DemoExplainer>
    </main>
  );
}
