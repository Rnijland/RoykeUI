import type { Metadata } from "next";

import { DemoExplainer, DemoHeader } from "@/components/demo-shell";
import { ScrollVideo } from "@/components/royke/scroll-video";
import { TextReveal } from "@/components/royke/text-reveal";

export const metadata: Metadata = {
  title: "Video Scrub — RoykeUI Motion Lab",
};

export default function VideoScrubDemo() {
  return (
    <main>
      <DemoHeader slug="video-scrub" />

      <ScrollVideo src="/video/orb-scrub.mp4" heightVh={400}>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <h1 className="text-5xl font-semibold tracking-tight drop-shadow-lg md:text-7xl">
            One mp4. Every frame a keyframe.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/70 drop-shadow">
            video.currentTime follows your scroll — encoded with{" "}
            <code className="font-mono">-g 1</code> so seeking is instant both ways.
          </p>
        </div>
      </ScrollVideo>

      <section className="mx-auto max-w-3xl px-6 py-32">
        <TextReveal as="h2" className="text-3xl font-semibold tracking-tight md:text-4xl">
          90% of the effect, 10% of the asset weight.
        </TextReveal>
        <p className="mt-6 text-lg text-muted-foreground">
          This page scrubs a single 1.9&nbsp;MB mp4 instead of 120 separate frames. The
          trade-off: seeking precision depends entirely on the encode. A normal mp4 has a
          keyframe every 2–10 seconds and will stutter badly when scrubbed backwards; the
          re-encode below makes every frame independently seekable.
        </p>
        <pre className="mt-8 overflow-x-auto rounded-lg border bg-card p-4 font-mono text-sm text-muted-foreground">
{`ffmpeg -i ai-clip.mp4 -vf scale=1280:-2 \\
  -c:v libx264 -crf 21 -g 1 \\
  -pix_fmt yuv420p -movflags +faststart \\
  -an scrub.mp4`}
        </pre>
      </section>

      <DemoExplainer slug="video-scrub">
        <p>
          Same sticky-wrapper layout as the frame sequence, but the rAF loop maps scroll
          progress to <code>video.currentTime</code>. The target time is approached with a
          lerp (<code>current += (target - current) * 0.18</code>) which smooths over seek
          latency — the same effect as GSAP&apos;s <code>scrub: 1</code>.
        </p>
        <p>
          The flags that matter: <code>-g 1</code> makes every frame a keyframe (3–5× file
          size, instant bidirectional seeks), <code>-movflags +faststart</code> moves the
          moov atom up front for progressive loading, and <code>-pix_fmt yuv420p</code>{" "}
          keeps Safari and older devices happy. iOS additionally needs{" "}
          <code>muted playsinline</code> and a touch-triggered play/pause cycle to unlock
          seeking — the component handles that.
        </p>
        <p>
          Rule of thumb: video scrub for hero backgrounds and quick builds; frame
          sequences when the scrub <em>is</em> the centerpiece.
        </p>
      </DemoExplainer>
    </main>
  );
}
