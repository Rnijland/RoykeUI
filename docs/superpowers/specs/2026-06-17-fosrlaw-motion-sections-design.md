# FOSRLAW Motion Sections — Design Spec

Date: 2026-06-17
Status: Approved (design); ready for implementation plan.

## Purpose

Grow the RoykeUI **internal toolkit** with three production-ready, reusable
components, demonstrated in a law-firm-styled showcase. The showcase is grounded
in a real client — **FOSRLAW** (Formichella & Sritawat, Attorneys at Law,
Bangkok) — whose redesign is the next project. Components stay **generic**; the
law-firm flavour lives only in the demo page.

Consumer: real client sites built by Virtuo. "Finished" = dependable enough to
ship without rework.

## The three components

1. **CinematicHero** — content-ready hero section (section).
2. **TextMaskReveal** — media-through-text statement (primitive).
3. **BentoGrid** + **BentoCard** — feature/practice gateway (section).

## Hard constraints

- **Do NOT modify existing `src/components/royke/` components.** Originals must
  stay intact in case the new work turns out worse. Reuse-by-import is allowed
  (composition does not change them). If a behavioural change to an existing
  primitive is needed, **fork a copy under a new name** instead of editing.
- All new files are additive: three new components, one demo route, one skill.

## Brand constraints (from FOSRLAW `design.md` — applied as component defaults)

Source: `D:\Codex\fosrlaw2026-workspace\KnowledgeDatabase\website-redesign\design.md`

- **Light/editorial dominant** canvas (white / paper `#F7F8FA`), NOT dark. Dark
  sections are rare and purposeful (hero overlay, proof band, footer).
- Brand blue `#0B5C9C`, deep blue `#073B63`; graphite `#3F4247`, ink `#111827`.
- **Gold `#B58A3B` reserved for ranking/proof accents only**, used sparingly.
  Teal `#047C83` = limited TMT accent.
- Motion is "quietly cinematic, not theatrical": subtle distances, slow easing,
  no scroll-hijacking, no dramatic text-splitting that hurts readability.
- Typography: Inter/Geist body + restrained serif (Cormorant / Source Serif 4)
  for select headings only. Bilingual EN/TH aware (do not hard-break on Latin
  assumptions; allow long strings).

These are **defaults**, exposed via props so the components remain general
purpose for flashier future clients.

## Production bar (every new component)

1. `"use client"`, fully typed, JSDoc on the props interface.
2. Accepts `className` (merged via `cn()`); forwards sensible DOM props.
3. Honors `prefers-reduced-motion` → animations degrade to the instant final
   state, never break.
4. SSR-safe: no `window`/`document` at module scope; guard browser APIs; no
   layout shift on hydrate.
5. Restrained, elegant defaults (the law-firm feel); intensity exposed via props.
6. Animate only `transform / opacity / filter / clip-path`; scrubbed tweens use
   `ease: "none"`.
7. Self-contained and copy-paste portable (the kit's defining principle).

## File layout (all additive)

```
src/components/royke/
  cinematic-hero.tsx        NEW (section)
  text-mask-reveal.tsx      NEW (primitive)
  bento-grid.tsx            NEW (exports BentoGrid + BentoCard)
  index.ts                  EDIT: add three exports (additive only)
src/app/demos/law-firm/
  page.tsx                  NEW showcase
src/lib/demos.ts            EDIT: register "law-firm" entry (additive only)
public/law-firm/            normalized assets live here
.claude/skills/
  motion-finished-sections/ NEW skill
docs/superpowers/specs/
  2026-06-17-fosrlaw-motion-sections-design.md  (this file)
```

Note: `index.ts` and `demos.ts` edits are additive registrations, not changes to
existing component behaviour — allowed under the hard constraint.

## Component APIs

### CinematicHero

Composes the existing `TextReveal` (imported, unmodified) for its headline and
accepts any backdrop via a `media` slot (existing `ScrollVideo` /
`ScrollFrameSequence`, or a plain `<video>`/`<img>`).

```ts
interface CinematicHeroProps {
  /** Backdrop slot: video / image / scrub primitive. Optional. */
  media?: React.ReactNode;
  /** "editorial" = content on a grid, media contained/scrimmed (default).
   *  "immersive" = full-bleed media with overlay. */
  layout?: "editorial" | "immersive";
  /** Overlay treatment for legibility. "brand" = deep-blue gradient (default). */
  overlay?: "brand" | "scrim" | "none";
  eyebrow?: React.ReactNode;
  title: React.ReactNode;          // rendered with gentle line reveal
  subtitle?: React.ReactNode;      // proof line
  actions?: React.ReactNode;       // CTA slot (primary + secondary)
  proof?: React.ReactNode;         // optional inline proof strip
  align?: "left" | "center";       // default "left" (editorial)
  parallax?: boolean;              // subtle desktop-only; auto-off for RM. default true
  scrollCue?: boolean;             // subtle scroll indicator
  className?: string;
}
```

Behaviour: `min-h-screen` (content on max-width grid), restrained headline reveal
(line fade-up, short distance — NOT char-splitting), desktop-only parallax that
disables under reduced-motion, brand-blue gradient overlay default.

Demo content: `media` = `hero-light.mp4`; eyebrow "Formichella & Sritawat —
Bangkok"; H1 "Thailand Counsel for Technology, Business, Property, and Disputes";
subtitle "Chambers Band 1 for TMT in Thailand. Trusted by international companies,
investors, and executives."; actions "Contact a Lawyer" / "Explore Practices".

### TextMaskReveal

Media shown *through* a giant headline using the `mix-blend-mode` technique
(solid overlay color = page background; heading knocked out via `multiply` on a
dark tone / `screen` on a light tone). Keeps **real, selectable, accessible DOM
text** in any font — no SVG-font issues, no image-only limitation.

```ts
interface TextMaskRevealProps {
  text: string;                    // the statement word/phrase
  media: React.ReactNode;          // video/img shown through the letters
  tone?: "light" | "dark";         // page background tone; sets blend mode. default "light"
  as?: "h2" | "h3" | "div";        // semantic tag (default "h2")
  reveal?: "in-view" | "scrub" | "none";  // default "in-view" (gentle scale/opacity)
  intensity?: number;              // subtlety of reveal motion (low default)
  className?: string;              // sizing via clamp() font here
}
```

Behaviour: reduced-motion → final state immediately; video media is
muted/loop/playsinline; reveal is a gentle scale+opacity as it enters (or scrub).
Guidance documented: use at most once per page (motion never becomes the message).

Demo content: one restrained statement moment, media = reuse `hero-light.mp4`,
text e.g. "Counsel that holds its ground." (final copy to confirm at build).

### BentoGrid + BentoCard

The practice/feature gateway. CSS grid bento with staggered scroll-in entrance
and subtle hover depth.

```ts
interface BentoGridProps {
  children: React.ReactNode;       // BentoCard[]
  columns?: number;                // responsive base (default 12)
  gap?: string;
  stagger?: number;                // entrance stagger seconds (subtle default)
  reveal?: "in-view" | "none";     // default "in-view"
  className?: string;
}

interface BentoCardProps {
  title: React.ReactNode;
  problem?: React.ReactNode;       // 1-sentence client problem
  tag?: React.ReactNode;           // proof/relevance tag (e.g. "Chambers Band 1")
  category?: React.ReactNode;      // small label
  href?: string;
  media?: React.ReactNode;         // background image slot
  span?: { col?: number; row?: number };  // bento sizing; feature card = 2x2
  icon?: React.ReactNode;
  className?: string;
}
```

Behaviour: card radius 6–8px (precise, not bubbly); hover = subtle translateY
lift + brand-blue keyline/border highlight; entrance = staggered fade-up via
motion `whileInView` (reduced-motion → instant); light cards on paper/white.

Demo content (6 cards, mapped to assets in `public/law-firm/`):
| Card | span | image |
|---|---|---|
| Technology, Media & Telecom | 2×2 feature | practice-tmt |
| Data Privacy, Cybersecurity & PDPA | 1×1 | practice-pdpa |
| Corporate, M&A & Foreign Investment | 1×1 | practice-corporate |
| Company Formation & Foreign Business | 1×1 | practice-company-formation |
| Real Estate & Property | 1×1 | practice-real-estate |
| Litigation & Dispute Resolution | 1×1 | practice-litigation |

Each card: title, 1-line client problem, a proof/relevance tag, category label,
link placeholder.

## Showcase page — `/demos/law-firm`

A single page composing all three in homepage order:
1. `CinematicHero` (hero-light.mp4 backdrop, FOSRLAW H1 + proof + CTAs).
2. `BentoGrid` practice gateway (6 cards above).
3. `TextMaskReveal` statement moment.

Registered in `src/lib/demos.ts` (additive). Demonstrates the components working
**together** — spacing, rhythm, transitions — which is where section quality is
proven. Ends with the standard `<DemoExplainer>` documenting the section patterns.

## Assets

- Provided: `public/video/hero-light.mp4`; six stills in `public/images/` named
  `practice-*.jpg.png` (Midjourney PNG export, double extension).
- Build step: normalize into `public/law-firm/` with clean names and web-optimized
  formats (resize + webp/jpg) so the demo is performant. Originals untouched.
- Components reference assets via props/slots, so swapping real photography later
  is a content change, not a code change.
- Production note (documented, not built now): real hero/practice photography and
  **real attorney portraits** should replace AI assets before client launch.

## Out of scope (this batch)

- Attorney cards/profiles, contact form, nav/footer, bilingual TH content,
  CMS/Payload integration, the actual FOSRLAW site build.
- Modifying or "upgrading" any existing royke component.

## Verification

- `corepack pnpm build` (type-check + prerender all routes, incl. `/demos/law-firm`).
- `corepack pnpm lint`.
- Manual: ride the showcase in the browser; confirm reduced-motion (OS setting)
  degrades all three to static final states with no breakage.

## Skill update

New `.claude/skills/motion-finished-sections/` capturing: how to build
content-ready sections on top of the motion primitives, the mix-blend text-mask
technique, the production bar, and the restrained-defaults philosophy.
