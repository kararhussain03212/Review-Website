"use client";

import { useEffect, type RefObject } from "react";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";

export type BeatAnimation =
  | "fade-up"
  | "slide-left"
  | "slide-right"
  | "scale-up"
  | "stagger-up"
  | "clip-reveal";

interface Options {
  animation: BeatAnimation;
  /** Once played, never reverses out even if the user scrolls back up. */
  persist?: boolean;
  /** CSS selector (relative to the section) for the elements that get staggered. */
  childSelector?: string;
}

/** Reveals a scroll-story beat once its element scrolls into the middle of the viewport. */
export function useBeatReveal(
  ref: RefObject<HTMLElement | null>,
  { animation, persist = false, childSelector = "[data-beat-child]" }: Options
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    registerGsap();

    const children = el.querySelectorAll(childSelector);
    const targets = children.length ? children : el;

    const base = { opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let fromVars: any;

    switch (animation) {
      case "slide-left":
        fromVars = { ...base, x: -70 };
        break;
      case "slide-right":
        fromVars = { ...base, x: 70 };
        break;
      case "scale-up":
        fromVars = { ...base, scale: 0.88, duration: 1, ease: "power2.out" };
        break;
      case "stagger-up":
        fromVars = { ...base, y: 55, duration: 0.8 };
        break;
      case "clip-reveal":
        fromVars = {
          ...base,
          clipPath: "inset(100% 0 0 0)",
          duration: 1.1,
          ease: "power4.inOut",
        };
        break;
      case "fade-up":
      default:
        fromVars = { ...base, y: 45 };
        break;
    }

    const tween = gsap.fromTo(targets, fromVars, {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      clipPath: "inset(0% 0 0 0)",
      duration: fromVars.duration,
      ease: fromVars.ease,
      stagger: fromVars.stagger,
      paused: true,
    });

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 78%",
      end: "top 30%",
      onEnter: () => tween.play(),
      onLeaveBack: () => {
        if (!persist) tween.reverse();
      },
      onEnterBack: () => tween.play(),
    });

    return () => {
      trigger.kill();
      tween.kill();
    };
  }, [ref, animation, persist, childSelector]);
}
