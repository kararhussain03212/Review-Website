"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";

interface StatsOverlayProps {
  topPercent: number;
}

export function StatsOverlay({ topPercent }: StatsOverlayProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const overlay = overlayRef.current;
    if (!section || !overlay) return;

    registerGsap();

    const counters = section.querySelectorAll<HTMLElement>("[data-counter]");
    const counterTweens = Array.from(counters).map((el) => {
      const target = parseFloat(el.dataset.counter || "0");
      return gsap.fromTo(
        el,
        { textContent: 0 },
        {
          textContent: target,
          duration: 1.6,
          ease: "power1.out",
          snap: { textContent: 1 },
          paused: true,
        }
      );
    });

    const content = section.querySelectorAll("[data-beat-child]");
    const contentTween = gsap.fromTo(
      content,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        paused: true,
      }
    );

    const revealTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top 70%",
      end: "bottom 30%",
      onEnter: () => {
        contentTween.play();
        counterTweens.forEach((t) => t.play());
      },
      onLeaveBack: () => {
        contentTween.reverse();
        counterTweens.forEach((t) => t.pause(0));
      },
      onEnterBack: () => contentTween.play(),
    });

    const overlayTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top 90%",
      end: "bottom 10%",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        let o = 0;
        if (p < 0.25) o = p / 0.25;
        else if (p > 0.75) o = (1 - p) / 0.25;
        else o = 1;
        overlay.style.opacity = String(o * 0.92);
      },
    });

    return () => {
      revealTrigger.kill();
      overlayTrigger.kill();
      counterTweens.forEach((t) => t.kill());
      contentTween.kill();
    };
  }, []);

  return (
    <>
      <div
        ref={overlayRef}
        className="pointer-events-none fixed inset-0 z-[15] bg-white opacity-0"
      />
      <div
        ref={sectionRef}
        style={{ top: `${topPercent}%` }}
        className="absolute left-0 z-20 w-full -translate-y-1/2 px-6"
      >
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-12 text-center sm:grid-cols-3">
          <div data-beat-child>
            <div className="text-6xl font-semibold tabular-nums text-neutral-900 md:text-7xl">
              <span data-counter="3">0</span>
            </div>
            <p className="mt-4 text-sm text-neutral-500">
              Steps from scan to review
            </p>
          </div>
          <div data-beat-child>
            <div className="text-6xl font-semibold tabular-nums text-neutral-900 md:text-7xl">
              &lt;<span data-counter="60">0</span>s
            </div>
            <p className="mt-4 text-sm text-neutral-500">
              To generate a business QR code
            </p>
          </div>
          <div data-beat-child>
            <div className="text-6xl font-semibold text-neutral-900 md:text-7xl">∞</div>
            <p className="mt-4 text-sm text-neutral-500">
              Businesses managed on one login
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
