"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ScrollFrameSequenceProps {
  /** Total number of frames in the sequence. */
  frameCount: number;
  /**
   * URL template containing `{i}`, replaced with the 1-based, zero-padded
   * frame number — e.g. "/sequences/orb/frame-{i}.webp". A template (not a
   * function) so server components can pass it across the RSC boundary.
   */
  frameSrc: string;
  /** Zero-pad width for `{i}` in the template. */
  pad?: number;
  /** Scroll distance of the pinned section, in viewport-heights. */
  heightVh?: number;
  /** Overlay content rendered above the canvas (it stays sticky too). */
  children?: React.ReactNode;
  className?: string;
}

/**
 * The Apple-AirPods technique: a canvas pinned to the viewport renders one
 * frame of a pre-exported image sequence per scroll position. The quality
 * ceiling for "AI video scrubbed by scroll" — perfectly smooth in both
 * directions on every browser.
 *
 * Performance notes (all implemented here):
 * - frames decode off the main thread via createImageBitmap
 * - frame 0 loads first so the hero paints immediately; the rest stream in
 * - drawing happens in a rAF loop gated by an IntersectionObserver and
 *   skips repaints when the quantized frame index hasn't changed
 * - cover-fit cropping is computed against the source rect, not CSS
 */
export function ScrollFrameSequence({
  frameCount,
  frameSrc,
  pad = 3,
  heightVh = 300,
  children,
  className,
}: ScrollFrameSequenceProps) {
  const frameUrl = useCallback(
    (index: number) => frameSrc.replace("{i}", String(index + 1).padStart(pad, "0")),
    [frameSrc, pad]
  );
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(ImageBitmap | null)[]>([]);
  const lastIndexRef = useRef(-1);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;
    const frame = framesRef.current[index];
    if (!canvas || !frame) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width: cw, height: ch } = canvas;
    const ir = frame.width / frame.height;
    const cr = cw / ch;
    let sx = 0,
      sy = 0,
      sw = frame.width,
      sh = frame.height;
    if (ir > cr) {
      sw = frame.height * cr;
      sx = (frame.width - sw) / 2;
    } else {
      sh = frame.width / cr;
      sy = (frame.height - sh) / 2;
    }
    ctx.drawImage(frame, sx, sy, sw, sh, 0, 0, cw, ch);
    lastIndexRef.current = index;
  }, []);

  // Load frames: frame 0 immediately, the rest in parallel batches.
  useEffect(() => {
    let cancelled = false;
    framesRef.current = new Array(frameCount).fill(null);

    const load = async (index: number) => {
      const res = await fetch(frameUrl(index));
      const blob = await res.blob();
      const bitmap = await createImageBitmap(blob);
      if (cancelled) {
        bitmap.close();
        return;
      }
      framesRef.current[index] = bitmap;
      if (index === 0) {
        setFirstFrameReady(true);
        if (lastIndexRef.current === -1) drawFrame(0);
      } else if (index === lastIndexRef.current) {
        drawFrame(index);
      }
    };

    (async () => {
      try {
        await load(0);
        const BATCH = 10;
        for (let start = 1; start < frameCount && !cancelled; start += BATCH) {
          await Promise.all(
            Array.from(
              { length: Math.min(BATCH, frameCount - start) },
              (_, i) => load(start + i).catch(() => {})
            )
          );
        }
      } catch {
        // network failure: the overlay content still renders
      }
    })();

    return () => {
      cancelled = true;
      framesRef.current.forEach((f) => f?.close());
      framesRef.current = [];
    };
  }, [frameCount, frameUrl, drawFrame]);

  // Size the canvas to the viewport (capped at 2x DPR) and run the scrub loop.
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      if (lastIndexRef.current >= 0) drawFrame(lastIndexRef.current);
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let active = false;

    const tick = () => {
      if (!active) return;
      const rect = wrapper.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const index = Math.round(progress * (frameCount - 1));
      if (index !== lastIndexRef.current && framesRef.current[index]) {
        drawFrame(index);
      }
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) rafId = requestAnimationFrame(tick);
      else cancelAnimationFrame(rafId);
    });
    observer.observe(wrapper);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [frameCount, drawFrame]);

  return (
    <div
      ref={wrapperRef}
      className={cn("relative", className)}
      style={{ height: `${heightVh}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas
          ref={canvasRef}
          className={cn(
            "absolute inset-0 h-full w-full transition-opacity duration-700",
            firstFrameReady ? "opacity-100" : "opacity-0"
          )}
        />
        {children}
      </div>
    </div>
  );
}
