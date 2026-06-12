import type { Metadata } from "next";
import Image from "next/image";

import { DemoExplainer, DemoHeader } from "@/components/demo-shell";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "CSS Scroll-Driven — RoykeUI Motion Lab",
};

const features = [
  ["scroll(root)", "Page progress bar — the strip at the top of this page."],
  ["view() + entry range", "These cards rising in as they cross the viewport."],
  ["view() + cover range", "The parallax drift on the images below."],
  ["named view-timeline", "The horizontal gallery at the end — zero JS."],
  ["@supports guard", "Everything degrades to static layout in Firefox."],
  ["zero bundle cost", "This entire page ships no animation JavaScript."],
] as const;

export default function CssScrollDemo() {
  return (
    <main>
      <DemoHeader slug="css-scroll" />

      {/* scroll(root)-driven page progress */}
      <div className="sda-progress fixed inset-x-0 top-0 z-50 h-1 bg-primary" />

      <section className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="max-w-3xl text-5xl font-semibold tracking-tight md:text-7xl">
          The browser is the animation engine.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Every motion on this page is pure CSS — <code className="font-mono">
          animation-timeline</code> with no JavaScript at all.
        </p>
        <p className="sda-unsupported mt-6 rounded-md border border-destructive/50 px-4 py-2 text-sm text-destructive">
          Your browser doesn&apos;t support scroll-driven animations yet (Firefox) — this
          page will look static. Open it in Chrome, Edge or Safari 26+.
        </p>
      </section>

      {/* view()-driven rise-ins */}
      <section className="mx-auto max-w-5xl px-6 py-24">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
          Reveals without observers
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {features.map(([code, text]) => (
            <Card key={code} className="sda-rise">
              <CardHeader>
                <CardTitle className="font-mono text-base text-primary">{code}</CardTitle>
                <CardDescription className="text-base">{text}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* view()-driven parallax */}
      <section className="mx-auto max-w-5xl space-y-24 px-6 py-24">
        {[2, 4].map((n) => (
          <div key={n} className="overflow-hidden rounded-2xl">
            <div className="sda-parallax relative aspect-[16/9] scale-y-[1.35]">
              <Image src={`/art/art-${n}.webp`} alt="" fill className="object-cover" />
            </div>
          </div>
        ))}
      </section>

      {/* named view-timeline horizontal gallery */}
      <section className="sda-gallery relative h-[300vh]">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="sda-horizontal flex w-max gap-6 px-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="relative h-[70vh] w-[80vw] shrink-0 overflow-hidden rounded-2xl md:w-[45vw]"
              >
                <Image src={`/art/art-${n}.webp`} alt="" fill className="object-cover" />
                <span className="absolute bottom-4 left-5 font-mono text-sm text-white/80">
                  panel {n} / 6 — no JavaScript
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DemoExplainer slug="css-scroll">
        <p>
          <code>animation-timeline: scroll(root)</code> binds a keyframe animation&apos;s
          progress to the page scrollbar; <code>view()</code> binds it to the element&apos;s
          own journey across the viewport, with <code>animation-range</code> picking the
          slice (e.g. <code>entry 0% entry 80%</code> = &quot;while entering&quot;).
        </p>
        <p>
          The horizontal gallery uses a <em>named</em> timeline: the 300vh wrapper
          declares <code>view-timeline: --royke-gallery</code> and the sticky track
          animates against it. That&apos;s the pure-CSS equivalent of a GSAP pinned
          horizontal scroll.
        </p>
        <p>
          Support: Chrome/Edge 115+, Safari 26+; Firefox is still behind a flag — so wrap
          everything in <code>@supports (animation-timeline: view())</code> and design
          the static fallback first. These run compositor-side, so they outperform any
          JS solution.
        </p>
      </DemoExplainer>
    </main>
  );
}
