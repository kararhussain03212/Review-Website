"use client";

interface LoaderProps {
  progress: number;
  ready: boolean;
}

export function Loader({ progress, ready }: LoaderProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white transition-opacity duration-700"
      style={{
        opacity: ready ? 0 : 1,
        pointerEvents: ready ? "none" : "auto",
      }}
      aria-hidden={ready}
    >
      <span className="text-sm font-medium tracking-[0.3em] text-neutral-400 uppercase">
        ReviewHub
      </span>
      <div className="h-px w-40 overflow-hidden bg-neutral-200">
        <div
          className="h-full bg-neutral-900 transition-[width] duration-150 ease-out"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-neutral-400">
        {Math.round(progress * 100)}%
      </span>
    </div>
  );
}
