import { cn } from "@/lib/utils";

interface MarqueeProps {
  children: React.ReactNode;
  /** Seconds per loop. */
  duration?: number;
  reverse?: boolean;
  /** Pause the loop while hovered. */
  pauseOnHover?: boolean;
  className?: string;
}

/**
 * Infinite marquee — pure CSS, renders on the server. Content is duplicated
 * once and the track translates -50%, so the loop is seamless as long as the
 * children render identically twice.
 */
export function Marquee({
  children,
  duration = 25,
  reverse = false,
  pauseOnHover = false,
  className,
}: MarqueeProps) {
  return (
    <div
      className={cn(
        "group flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]",
        className
      )}
    >
      <div
        className={cn(
          "flex w-max shrink-0 animate-[royke-marquee_var(--marquee-duration)_linear_infinite] items-center gap-8 pr-8 will-change-transform",
          reverse && "[animation-direction:reverse]",
          pauseOnHover && "group-hover:[animation-play-state:paused]"
        )}
        style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
      >
        {children}
        {children}
      </div>
    </div>
  );
}
