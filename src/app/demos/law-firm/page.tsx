import Image from "next/image";
import Link from "next/link";

import { DemoExplainer, DemoHeader } from "@/components/demo-shell";
import { Button } from "@/components/ui/button";
import { CinematicHero } from "@/components/royke/cinematic-hero";
import { BentoGrid, BentoCard } from "@/components/royke/bento-grid";
import { TextMaskReveal } from "@/components/royke/text-mask-reveal";

const practices = [
  {
    title: "Technology, Media & Telecom",
    category: "Expertise",
    problem:
      "NBTC licensing, satellite landing rights, and telecom regulation for operators entering Thailand.",
    tag: "Chambers Band 1 · TMT",
    img: "/law-firm/practice-tmt.webp",
    span: "feature" as const,
  },
  {
    title: "Data Privacy, Cybersecurity & PDPA",
    category: "Expertise",
    problem: "PDPA compliance, cross-border transfers, and breach response for data-driven businesses.",
    img: "/law-firm/practice-pdpa.webp",
  },
  {
    title: "Corporate, M&A & Foreign Investment",
    category: "Expertise",
    problem: "Deal structuring, due diligence, and FDI strategy for multinationals and investors.",
    img: "/law-firm/practice-corporate.webp",
  },
  {
    title: "Company Formation & Foreign Business",
    category: "Expertise",
    problem: "Thai company structures, FBA and BOI guidance, and nominee-risk avoidance done correctly.",
    img: "/law-firm/practice-company-formation.webp",
  },
  {
    title: "Real Estate & Property",
    category: "Expertise",
    problem: "Title and ownership checks, foreign-quota issues, and contract review before you sign.",
    img: "/law-firm/practice-real-estate.webp",
  },
  {
    title: "Litigation & Dispute Resolution",
    category: "Expertise",
    problem: "Senior counsel for active commercial disputes, with Thai-court fluency and conflict-safe intake.",
    img: "/law-firm/practice-litigation.webp",
  },
];

const proof = [
  "Chambers Band 1 — TMT",
  "Legal 500 Asia-Pacific",
  "Asia Business Law Journal",
  "65+ years combined",
];

export default function LawFirmDemo() {
  return (
    <main data-theme="lawfirm" className="bg-background text-foreground">
      <DemoHeader slug="law-firm" />

      <CinematicHero
        layout="editorial"
        overlay="brand"
        eyebrow="Formichella & Sritawat — Bangkok"
        title="Thailand Counsel for Technology, Business, Property, and Disputes"
        subtitle="Chambers Band 1 for TMT in Thailand. Trusted by international companies, investors, and executives."
        media={
          <video
            src="/video/hero-light.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        }
        actions={
          <>
            <Button size="lg" asChild>
              <Link href="#contact">Contact a Lawyer</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="#expertise">Explore Practices</Link>
            </Button>
          </>
        }
        proof={
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75">
            {proof.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span aria-hidden className="text-[#e3c789]">
                  ✦
                </span>
                {p}
              </li>
            ))}
          </ul>
        }
      />

      {/* Practice gateway */}
      <section id="expertise" className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.22em] text-primary">
            Expertise
          </p>
          <h2 className="text-balance text-3xl font-medium tracking-tight [font-family:var(--font-serif),Georgia,serif] md:text-5xl">
            Specialist depth across the matters that move international business.
          </h2>
        </div>

        <BentoGrid>
          {practices.map((p) => (
            <BentoCard
              key={p.title}
              span={p.span}
              category={p.category}
              title={p.title}
              problem={p.problem}
              tag={p.tag}
              href="#contact"
              media={
                <Image
                  src={p.img}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              }
            />
          ))}
        </BentoGrid>
      </section>

      {/* Statement moment */}
      <TextMaskReveal
        tone="light"
        text="Counsel that holds its ground."
        media={
          <video src="/video/hero-light.mp4" autoPlay muted loop playsInline preload="metadata" />
        }
      />

      <DemoExplainer slug="law-firm">
        <p>
          This page composes three <em>finished</em> components — not raw motion mechanics. Each
          carries the FOSRLAW brand defaults (light editorial canvas, deep-blue overlays, gold
          reserved for proof) yet stays generic and reusable.
        </p>
        <p>
          <code>CinematicHero</code> reuses the existing <code>TextReveal</code> for a restrained
          line-by-line headline and takes any backdrop via a <code>media</code> slot, with a
          desktop-only parallax drift that disables under reduced motion.
        </p>
        <p>
          <code>BentoGrid</code> + <code>BentoCard</code> lay out the practice gateway — six tiles
          fill a tidy 3×3 with one <code>span=&quot;feature&quot;</code> card, staggering in on
          scroll with a subtle hover lift and brand keyline.
        </p>
        <p>
          <code>TextMaskReveal</code> plays the Bangkok footage <em>inside</em> the statement
          headline using <code>mix-blend-mode</code> — the text stays real, selectable, accessible
          DOM text in any font. All three degrade to a static final state for{" "}
          <code>prefers-reduced-motion</code>.
        </p>
      </DemoExplainer>
    </main>
  );
}
