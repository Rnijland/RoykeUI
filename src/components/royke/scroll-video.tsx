"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface ScrollVideoProps {
  /** mp4 re-encoded with `-g 1` (every frame a keyframe) — see scripts/frames-to-video.mjs */
  src: string;
  /** Scroll distance of the pinned section, in viewport-heights. */
  heightVh?: number;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Scrubs a <video>'s currentTime with scroll position. The pragmatic,
 * low-asset-weight alternative to a frame sequence: one mp4, but it MUST be
 * encoded with a keyframe interval of 1 (`ffmpeg -g 1`) or seeking will
 * stutter, especially scrolling upward.
 *
 * The target time is eased toward with a small lerp each frame, which hides
 * seek latency the same way GSAP's `scrub: 1` does.
 */
export function ScrollVideo({
  src,
  heightVh = 300,
  children,
  className,
}: ScrollVideoProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const video = videoRef.current;
    if (!wrapper || !video) return;

    let rafId = 0;
    let active = false;
    let current = 0;

    const tick = () => {
      if (!active) return;
      const duration = video.duration;
      if (duration && video.readyState >= 1) {
        const rect = wrapper.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
        const target = progress * Math.max(0, duration - 0.05);
        current += (target - current) * 0.18;
        if (Math.abs(video.currentTime - current) > 1 / 60) {
          video.currentTime = current;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) rafId = requestAnimationFrame(tick);
      else cancelAnimationFrame(rafId);
    });
    observer.observe(wrapper);

    // iOS requires a (muted, inline) play/pause cycle before currentTime
    // seeking is unlocked.
    const unlock = () => {
      video.play().then(() => video.pause()).catch(() => {});
      window.removeEventListener("touchstart", unlock);
    };
    window.addEventListener("touchstart", unlock, { passive: true });

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={cn("relative", className)}
      style={{ height: `${heightVh}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <video
          ref={videoRef}
          src={src}
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {children}
      </div>
    </div>
  );
}
