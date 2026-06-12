"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useSpring } from "motion/react";

import { DemoExplainer, DemoHeader } from "@/components/demo-shell";
import { StickyCardStack } from "@/components/royke/sticky-card-stack";
import { ParallaxLayer } from "@/components/royke/parallax-layer";
import { ScrollProgress } from "@/components/royke/scroll-progress";

const cards = [
  { art: 1, title: "Cards that stack", body: "Each card pins, then recedes as the next slides over it." },
  { art: 4, title: "Driven by one MotionValue", body: "A single useScroll progress is sliced per card with useTransform." },
  { art: 2, title: "No GSAP required", body: "motion/react handles scroll-linked values natively — hardware-accelerated where the browser supports ScrollTimeline." },
];

function ZoomHero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.4]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const smooth = useSpring(scale, { stiffness: 100, damping: 30 });

  return (
    <section ref={ref} className="relative h-[150vh]">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <motion.div style={{ scale: smooth }} className="absolute inset-0">
          <Image src="/art/art-6.webp" alt="" fill priority className="object-cover opacity-50" />
        </motion.div>
        <motion.div style={{ opacity }} className="relative px-6 text-center">
          <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
            Springs, not keyframes.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            useScroll → useTransform → useSpring. The React-native motion stack.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export default function MotionDemo() {
  return (
    <main>
      <DemoHeader slug="motion" />
      <ScrollProgress />

      <ZoomHero />

      <StickyCardStack>
        {cards.map((c) => (
          <div key={c.art} className="relative h-full w-full">
            <Image src={`/art/art-${c.art}.webp`} alt="" fill className="object-cover" />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-10">
              <h2 className="text-3xl font-semibold md:text-5xl">{c.title}</h2>
              <p className="mt-3 max-w-lg text-lg text-white/70">{c.body}</p>
            </div>
          </div>
        ))}
      </StickyCardStack>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-40 md:grid-cols-3">
        {[3, 5, 2].map((n, i) => (
          <ParallaxLayer
            key={n}
            offset={10 + i * 8}
            className="aspect-[3/4] rounded-2xl"
          >
            <div className="relative h-[130%] w-full -translate-y-[12%]">
              <Image src={`/art/art-${n}.webp`} alt="" fill className="object-cover" />
            </div>
          </ParallaxLayer>
        ))}
      </section>

      <DemoExplainer slug="motion">
        <p>
          <code>useScroll({"{ target, offset }"})</code> returns a 0–1{" "}
          <code>MotionValue</code> for any element&apos;s journey. <code>useTransform</code>{" "}
          maps it to styles, and <code>useSpring</code> adds physics on top — that&apos;s the
          whole API surface this page uses.
        </p>
        <p>
          The card deck slices one progress value into per-card ranges
          (<code>[i/n, (i+1)/n]</code>): as the next card arrives, the previous one
          scales to 0.92 and dims. Sticky positioning does the pinning — no scroll
          hijacking anywhere.
        </p>
        <p>
          The columns at the end drift at different speeds via a tiny{" "}
          <code>ParallaxLayer</code> wrapper — the depth illusion that makes collages
          feel alive.
        </p>
      </DemoExplainer>
    </main>
  );
}
