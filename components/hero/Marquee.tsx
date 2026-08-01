"use client";

import { useEffect, useRef, type RefObject } from "react";
import { registerGsap, ScrollTrigger } from "@/lib/gsap";

const INDUSTRIES = [
  "RESTAURANTS",
  "CAFÉS",
  "HOTELS",
  "SALONS",
  "GYMS",
  "RETAIL",
  "PHARMACIES",
  "CLINICS",
];

const WINDOW_START = 0.68;
const WINDOW_END = 0.9;
const FADE = 0.035;

interface MarqueeProps {
  containerRef: RefObject<HTMLElement | null>;
}

export function Marquee({ containerRef }: MarqueeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!container || !wrap || !track) return;

    registerGsap();

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        const local = Math.min(
          1,
          Math.max(0, (p - WINDOW_START) / (WINDOW_END - WINDOW_START))
        );
        track.style.transform = `translate3d(${-(4 + local * 26)}%, 0, 0)`;

        let opacity = 0;
        if (p >= WINDOW_START && p < WINDOW_START + FADE) {
          opacity = (p - WINDOW_START) / FADE;
        } else if (p >= WINDOW_START + FADE && p <= WINDOW_END - FADE) {
          opacity = 1;
        } else if (p > WINDOW_END - FADE && p <= WINDOW_END) {
          opacity = 1 - (p - (WINDOW_END - FADE)) / FADE;
        }
        wrap.style.opacity = String(opacity);
        wrap.style.pointerEvents = opacity > 0.05 ? "auto" : "none";
      },
    });

    return () => trigger.kill();
  }, [containerRef]);

  const loop = [...INDUSTRIES, ...INDUSTRIES];

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none fixed top-1/2 z-20 w-full -translate-y-1/2 overflow-hidden border-y border-neutral-200 bg-white py-6 opacity-0"
    >
      <div ref={trackRef} className="flex w-max whitespace-nowrap will-change-transform">
        {loop.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className="mx-6 text-[11vw] leading-none font-semibold tracking-tight text-neutral-800 sm:text-[8vw] md:mx-10 md:text-[6vw]"
          >
            {word}
            <span className="mx-6 text-neutral-300 md:mx-10">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
