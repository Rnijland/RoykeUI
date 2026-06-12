"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { DemoExplainer, DemoHeader } from "@/components/demo-shell";
import { SmoothScroll } from "@/components/royke/smooth-scroll";
import { TextReveal } from "@/components/royke/text-reveal";
import { HorizontalScroll } from "@/components/royke/horizontal-scroll";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function PinnedHero() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // One scrubbed timeline choreographs all layers while the hero is pinned.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: "+=150%",
          scrub: 1,
          pin: true,
        },
      });
      tl.to(".hero-bg", { scale: 1.25, ease: "none" }, 0)
        .to(".hero-title", { yPercent: -40, opacity: 0, ease: "none" }, 0)
        .fromTo(
          ".hero-reveal",
          { clipPath: "inset(45% 35% 45% 35% round 16px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" },
          0.15
        )
        .from(".hero-caption", { opacity: 0, y: 40, ease: "none" }, 0.6);
    },
    { scope: ref }
  );

  return (
    <section ref={ref} className="relative h-screen overflow-hidden">
      <div className="hero-bg absolute inset-0 will-change-transform">
        <Image src="/art/art-3.webp" alt="" fill priority className="object-cover opacity-40" />
      </div>
      <div className="hero-title absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
          Pin. Scrub. Choreograph.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          One GSAP timeline, four layers, driven by your scrollbar.
        </p>
      </div>
      <div className="hero-reveal absolute inset-0 will-change-[clip-path]">
        <Image src="/art/art-1.webp" alt="" fill className="object-cover" />
        <div className="hero-caption absolute inset-0 flex items-end justify-center pb-20">
          <p className="rounded-full border border-white/20 bg-black/40 px-6 py-2 text-sm backdrop-blur">
            clip-path reveal at scroll 60%
          </p>
        </div>
      </div>
    </section>
  );
}

export default function GsapDemo() {
  return (
    <SmoothScroll>
      <main>
        <DemoHeader slug="gsap" />

        <PinnedHero />

        <section className="mx-auto max-w-4xl px-6 py-40">
          <TextReveal as="h2" mode="lines" className="text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            SplitText masks every line and slides it up from its own overflow.
          </TextReveal>
          <TextReveal
            as="p"
            mode="words"
            className="mt-10 text-xl leading-relaxed text-muted-foreground"
          >
            Since GSAP 3.13 every premium plugin is free — SplitText, MorphSVG, DrawSVG,
            ScrollSmoother. This paragraph staggers in word by word; the headline above
            reveals line by line. Both revert cleanly thanks to the useGSAP hook.
          </TextReveal>
        </section>

        <HorizontalScroll>
          {[5, 6, 2, 4].map((n, i) => (
            <div key={n} className="relative flex h-full w-screen shrink-0 items-center justify-center md:w-[60vw]">
              <div className="relative h-[70vh] w-[85%] overflow-hidden rounded-2xl">
                <Image src={`/art/art-${n}.webp`} alt="" fill className="object-cover" />
                <div className="absolute bottom-6 left-6">
                  <p className="font-mono text-sm text-white/70">panel 0{i + 1}</p>
                  <p className="text-2xl font-medium">Vertical scroll, horizontal travel</p>
                </div>
              </div>
            </div>
          ))}
        </HorizontalScroll>

        <section className="mx-auto max-w-4xl px-6 py-40 text-center">
          <TextReveal as="h2" mode="chars" scrub className="text-4xl font-semibold tracking-tight md:text-6xl">
            Scrubbed, character by character.
          </TextReveal>
        </section>

        <DemoExplainer slug="gsap">
          <p>
            The hero pins for 150% of the viewport height while a single scrubbed
            timeline runs four tweens against it: background scale, title exit, a{" "}
            <code>clip-path</code> inset reveal and a caption entrance. Positioning tweens
            on one timeline (<code>tl.to(..., 0.15)</code>) is what makes complex scenes
            manageable.
          </p>
          <p>
            Everything runs through <code>useGSAP(..., {"{ scope: ref }"})</code> — GSAP&apos;s
            React hook that scopes selectors and auto-reverts on unmount, which is what
            keeps ScrollTrigger sane in Next.js with fast refresh and route changes.
          </p>
          <p>
            Lenis provides inertia smoothing, driven from GSAP&apos;s ticker (one rAF loop, not
            two) with <code>ScrollTrigger.update</code> bound to its scroll event.
          </p>
        </DemoExplainer>
      </main>
    </SmoothScroll>
  );
}
