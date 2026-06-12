import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { demos } from "@/lib/demos";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Marquee } from "@/components/royke/marquee";
import { ScrollProgress } from "@/components/royke/scroll-progress";
import { TextReveal } from "@/components/royke/text-reveal";

export default function Home() {
  return (
    <main>
      <ScrollProgress />

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.3_0.08_280/.5),transparent_60%)]"
        />
        <Badge variant="outline" className="mb-6 border-primary/40 text-primary">
          RoykeUI · Motion Lab
        </Badge>
        <h1 className="max-w-4xl text-center text-5xl font-semibold tracking-tight md:text-7xl">
          Scroll-cinematic techniques, decoded.
        </h1>
        <p className="mt-6 max-w-2xl text-center text-lg text-muted-foreground">
          Six production techniques for motion websites — from AI-video scrubbing to
          pure-CSS scroll timelines — each one a working demo backed by a reusable
          component and a Claude Code skill.
        </p>
        <div className="mt-10 animate-bounce text-sm text-muted-foreground">
          scroll ↓
        </div>
      </section>

      {/* Tech marquee */}
      <Marquee duration={30} className="border-y py-6 text-2xl font-medium text-muted-foreground">
        {[
          "Canvas Frame Scrubbing",
          "ffmpeg -g 1",
          "GSAP ScrollTrigger",
          "SplitText",
          "animation-timeline: view()",
          "motion/react",
          "Lenis",
          "React Three Fiber",
        ].map((t) => (
          <span key={t} className="flex items-center gap-8">
            {t} <span className="text-primary">✦</span>
          </span>
        ))}
      </Marquee>

      {/* Demo index */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <TextReveal as="h2" className="text-3xl font-semibold tracking-tight md:text-5xl">
          The six methods
        </TextReveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {demos.map((demo, i) => (
            <Link key={demo.slug} href={`/demos/${demo.slug}`} className="group">
              <Card className="h-full overflow-hidden pt-0 transition-colors hover:border-primary/50">
                <div className="relative h-40 overflow-hidden">
                  <Image
                    src={`/art/art-${(i % 6) + 1}.webp`}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                  <span className="absolute bottom-3 left-4 font-mono text-sm text-muted-foreground">
                    0{i + 1}
                  </span>
                </div>
                <CardHeader className="pt-6">
                  <CardTitle className="flex items-center justify-between text-xl">
                    {demo.title}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </CardTitle>
                  <CardDescription>{demo.tagline}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {demo.tech.map((t) => (
                    <Badge key={t} variant="secondary" className="font-mono text-[11px]">
                      {t}
                    </Badge>
                  ))}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t px-6 py-10 text-center text-sm text-muted-foreground">
        RoykeUI Motion Lab — components in <code className="font-mono">src/components/royke</code>,
        skills in <code className="font-mono">.claude/skills</code>.
      </footer>
    </main>
  );
}
