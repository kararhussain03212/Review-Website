"use client";

import { useRef, type RefObject } from "react";
import { useScrollScrubCanvas } from "@/hooks/useScrollScrubCanvas";

interface CanvasStageProps {
  containerRef: RefObject<HTMLElement | null>;
  imagesRef: RefObject<Array<HTMLImageElement | null>>;
  ready: boolean;
}

export function CanvasStage({ containerRef, imagesRef, ready }: CanvasStageProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useScrollScrubCanvas({ canvasRef, containerRef, wrapperRef, imagesRef, ready });

  return (
    <div
      ref={wrapperRef}
      className="pointer-events-none fixed inset-0 z-10 bg-white"
      style={{ clipPath: "circle(0% at 50% 50%)" }}
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full [mask-image:radial-gradient(ellipse_62%_58%_at_50%_50%,#000_55%,transparent_92%)] [-webkit-mask-image:radial-gradient(ellipse_62%_58%_at_50%_50%,#000_55%,transparent_92%)]"
      />
    </div>
  );
}
