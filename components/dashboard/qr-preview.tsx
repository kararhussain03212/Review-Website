"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

interface QrPreviewProps {
  value: string;
  size?: number;
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
}

/**
 * Renders a real, standards-compliant QR code (via the `qrcode` package) that
 * encodes `value` — not a decorative placeholder. The library gives us an SVG
 * string, which we inject and then hand the live <svg> node back through
 * `svgRef` so callers (e.g. qr-card.tsx) can still serialize/export it.
 */
export function QrPreview({ value, size = 200, className, svgRef }: QrPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setError(false);

    QRCode.toString(value, {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#ffffff" },
    })
      .then((svgMarkup) => {
        if (cancelled || !containerRef.current) return;
        containerRef.current.innerHTML = svgMarkup;

        const svg = containerRef.current.querySelector("svg");
        if (svg) {
          svg.setAttribute("width", String(size));
          svg.setAttribute("height", String(size));
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "QR code for review link");
          if (typeof svgRef === "function") svgRef(svg);
          else if (svgRef && "current" in svgRef) (svgRef as React.RefObject<SVGSVGElement | null>).current = svg;
        }
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [value, size, svgRef]);

  if (error) {
    return (
      <div
        className={className}
        style={{ width: size, height: size }}
        role="img"
        aria-label="QR code failed to load"
      >
        <p className="flex h-full items-center justify-center text-center text-xs text-muted-foreground">
          Couldn&apos;t generate QR code
        </p>
      </div>
    );
  }

  return <div ref={containerRef} className={className} style={{ width: size, height: size }} />;
}
