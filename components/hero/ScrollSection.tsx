"use client";

import { useRef, type ReactNode } from "react";
import { useBeatReveal, type BeatAnimation } from "@/hooks/useBeatReveal";
import { cn } from "@/lib/utils";

interface ScrollSectionProps {
  id?: string;
  topPercent: number;
  align?: "left" | "right" | "center";
  animation: BeatAnimation;
  persist?: boolean;
  children: ReactNode;
  className?: string;
}

export function ScrollSection({
  id,
  topPercent,
  align = "left",
  animation,
  persist,
  children,
  className,
}: ScrollSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  useBeatReveal(ref, { animation, persist });

  return (
    <div
      ref={ref}
      id={id}
      style={{ top: `${topPercent}%` }}
      className={cn(
        "absolute z-20 w-full -translate-y-1/2 px-6 md:px-0",
        align === "left" && "md:pr-[54vw] md:pl-[7vw]",
        align === "right" && "md:pl-[54vw] md:pr-[7vw]",
        align === "center" && "flex justify-center px-6"
      )}
    >
      <div
        className={cn(
          "mx-auto max-w-lg rounded-3xl bg-white p-6 text-center shadow-[0_8px_40px_-12px_rgba(0,0,0,0.15)] md:mx-0 md:max-w-[38vw] md:rounded-none md:bg-transparent md:p-0 md:shadow-none",
          align !== "center" && "md:text-left",
          align === "center" && "max-w-2xl",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}
