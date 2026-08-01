"use client";

import { useEffect, useRef, useState } from "react";
import {
  BACKGROUND_BATCH_SIZE,
  FRAME_COUNT,
  PRIORITY_FRAME_COUNT,
  frameUrl,
} from "@/lib/frames";

export interface FramePreloaderState {
  /** true once the priority batch has loaded and the canvas can start rendering */
  ready: boolean;
  /** 0-1 progress across the *entire* sequence, for the loader progress bar */
  progress: number;
}

function loadImage(src: string, signal: AbortSignal): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve(null);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
    signal.addEventListener("abort", () => resolve(null), { once: true });
  });
}

/**
 * Two-phase loader: blocks on the first PRIORITY_FRAME_COUNT frames for fast
 * first paint, then streams the rest in background batches.
 */
export function useFramePreloader() {
  const imagesRef = useRef<Array<HTMLImageElement | null>>(
    new Array(FRAME_COUNT).fill(null)
  );
  const [state, setState] = useState<FramePreloaderState>({
    ready: false,
    progress: 0,
  });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    let loadedCount = 0;

    const bumpProgress = () => {
      loadedCount += 1;
      if (!cancelled) {
        setState((prev) => ({
          ...prev,
          progress: Math.min(1, loadedCount / FRAME_COUNT),
        }));
      }
    };

    async function run() {
      const priorityIndices = Array.from(
        { length: Math.min(PRIORITY_FRAME_COUNT, FRAME_COUNT) },
        (_, i) => i
      );

      await Promise.all(
        priorityIndices.map(async (i) => {
          const img = await loadImage(frameUrl(i), controller.signal);
          imagesRef.current[i] = img;
          bumpProgress();
        })
      );

      if (cancelled) return;
      setState((prev) => ({ ...prev, ready: true }));

      const remaining = Array.from(
        { length: FRAME_COUNT - priorityIndices.length },
        (_, i) => i + priorityIndices.length
      );

      for (let i = 0; i < remaining.length; i += BACKGROUND_BATCH_SIZE) {
        if (cancelled) return;
        const batch = remaining.slice(i, i + BACKGROUND_BATCH_SIZE);
        await Promise.all(
          batch.map(async (index) => {
            const img = await loadImage(frameUrl(index), controller.signal);
            imagesRef.current[index] = img;
            bumpProgress();
          })
        );
      }
    }

    run();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return { images: imagesRef, ...state };
}
