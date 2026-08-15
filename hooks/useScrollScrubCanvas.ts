"use client";

import { useEffect, type RefObject } from "react";
import { ScrollTrigger, registerGsap } from "@/lib/gsap";
import { FRAME_COUNT, FRAME_SPEED } from "@/lib/frames";

const IMAGE_SCALE = 0.86;

/** Circle-wipe reveal completes by this fraction of container scroll progress. */
const WIPE_END = 0.05;
/** Canvas fades out over the final fraction of container scroll progress. */
const OUTRO_START = 0.965;

interface Options {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  containerRef: RefObject<HTMLElement | null>;
  wrapperRef: RefObject<HTMLDivElement | null>;
  imagesRef: RefObject<Array<HTMLImageElement | null>>;
  ready: boolean;
}

export function useScrollScrubCanvas({
  canvasRef,
  containerRef,
  wrapperRef,
  imagesRef,
  ready,
}: Options) {
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !container || !wrapper) return;

    registerGsap();

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let currentFrame = -1;
    let rafId = 0;

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(currentFrame < 0 ? 0 : currentFrame, true);
    }

    function draw(index: number, force = false) {
      if (!force && index === currentFrame) return;
      currentFrame = index;
      const img = imagesRef.current?.[index];
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;

      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, cw, ch);

      if (!img) return;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    const resizeObserver = new ResizeObserver(() => {
      window.requestAnimationFrame(resize);
    });
    resizeObserver.observe(canvas);

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.8,
      onUpdate: (self) => {
        const p = self.progress;

        const accelerated = Math.min(p * FRAME_SPEED, 1);
        const index = Math.min(
          Math.floor(accelerated * (FRAME_COUNT - 1)),
          FRAME_COUNT - 1
        );
        rafId = window.requestAnimationFrame(() => draw(index));

        const wipeProgress = Math.min(1, Math.max(0, p / WIPE_END));
        const radius = wipeProgress * 82;
        const core = Math.max(radius * 0.35, 0);
        const mid = core + (radius - core) * 0.6;
        const mask = `radial-gradient(circle at 50% 50%, #000 ${core}%, rgba(0,0,0,0.5) ${mid}%, transparent ${radius}%)`;
        wrapper.style.setProperty("-webkit-mask-image", mask);
        wrapper.style.maskImage = mask;

        const outro =
          p >= OUTRO_START ? (p - OUTRO_START) / (1 - OUTRO_START) : 0;
        wrapper.style.opacity = String(1 - outro);
        wrapper.style.pointerEvents = outro >= 1 ? "none" : "auto";
      },
    });

    resize();

    return () => {
      resizeObserver.disconnect();
      trigger.kill();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ready, canvasRef, containerRef, wrapperRef, imagesRef]);
}
