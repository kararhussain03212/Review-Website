export const FRAME_COUNT = 240;

/**
 * Frames play out 1:1 across the full scroll container, so the video's
 * zoom climax (crowded with card UI, no side margin for text) lands at
 * the very end — under the dark stats overlay / marquee / persisted CTA,
 * not behind any side-aligned narrative text.
 */
export const FRAME_SPEED = 1.0;

/** First N frames block the loader; the rest load in background batches. */
export const PRIORITY_FRAME_COUNT = 10;

/** Concurrent fetch batch size for the background frame-loading phase. */
export const BACKGROUND_BATCH_SIZE = 18;

export function frameUrl(index: number): string {
  const clamped = Math.min(Math.max(index, 0), FRAME_COUNT - 1);
  return `/frames/frame_${String(clamped + 1).padStart(4, "0")}.webp`;
}
