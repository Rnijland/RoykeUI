export interface DemoMeta {
  slug: string;
  title: string;
  tagline: string;
  tech: string[];
  /** What you'd reach for it on a client site. */
  useFor: string;
}

export const demos: DemoMeta[] = [
  {
    slug: "frame-sequence",
    title: "Frame-Sequence Scrub",
    tagline:
      "An AI-generated movie exported as frames, drawn to a pinned canvas — one frame per scroll position. The Apple AirPods technique.",
    tech: ["Canvas 2D", "ImageBitmap", "WebP sequence"],
    useFor: "Flagship hero storytelling — the highest-quality scroll-cinema.",
  },
  {
    slug: "video-scrub",
    title: "Video Scrub",
    tagline:
      "The same movie as a single mp4, re-encoded with a keyframe on every frame (-g 1), scrubbed via video.currentTime.",
    tech: ["HTML5 video", "ffmpeg -g 1", "lerp smoothing"],
    useFor: "Fast builds and small repos — one asset instead of 120.",
  },
  {
    slug: "css-scroll",
    title: "CSS Scroll-Driven",
    tagline:
      "Zero JavaScript: animation-timeline: scroll() and view() drive progress bars, reveals, parallax and a horizontal gallery.",
    tech: ["animation-timeline", "view()", "@supports"],
    useFor: "Free perf wins — reveals and parallax with no JS bundle at all.",
  },
  {
    slug: "gsap",
    title: "GSAP ScrollTrigger",
    tagline:
      "Pinned scenes, SplitText line reveals, horizontal panels and layered parallax — the awwwards workhorse, now 100% free.",
    tech: ["GSAP 3.15", "ScrollTrigger", "SplitText", "Lenis"],
    useFor: "Complex choreography: pinning, scrubbing, timeline sequencing.",
  },
  {
    slug: "motion",
    title: "motion.dev Sections",
    tagline:
      "useScroll + useTransform powering a sticky card deck, parallax collage and spring physics — React-native motion design.",
    tech: ["motion/react", "useScroll", "springs"],
    useFor: "React-idiomatic sections; hardware-accelerated where supported.",
  },
  {
    slug: "three",
    title: "3D Scroll Scene",
    tagline:
      "A React Three Fiber scene where scroll drives the camera and materials — real-time 3D instead of pre-rendered video.",
    tech: ["React Three Fiber", "drei ScrollControls", "three.js"],
    useFor: "Interactive product/3D moments that pre-rendered video can't do.",
  },
  {
    slug: "law-firm",
    title: "Finished Sections",
    tagline:
      "Three content-ready sections — a cinematic hero, a practice-area bento grid, and a mix-blend text-mask statement — composed into a real law-firm landing.",
    tech: ["CinematicHero", "BentoGrid", "TextMaskReveal"],
    useFor: "Shipping production sections on client sites, not just motion mechanics.",
  },
];
