"use client";

import { useRef } from "react";
import { QrCode, ScanLine, MessageSquareHeart } from "lucide-react";
import { useFramePreloader } from "@/hooks/useFramePreloader";
import { Loader } from "@/components/hero/Loader";
import { HeroStandalone } from "@/components/hero/HeroStandalone";
import { CanvasStage } from "@/components/hero/CanvasStage";
import { ScrollSection } from "@/components/hero/ScrollSection";
import { StatsOverlay } from "@/components/hero/StatsOverlay";
import { Marquee } from "@/components/hero/Marquee";
import { Button } from "@/components/ui/button";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

const steps = [
  {
    icon: QrCode,
    title: "Generate a QR code",
    body: "Create a unique code for your business in seconds — print it, sticker it, table it.",
  },
  {
    icon: ScanLine,
    title: "Customers scan it",
    body: "Right at the counter, the table, or checkout — no app to download.",
  },
  {
    icon: MessageSquareHeart,
    title: "Reviews land in your dashboard",
    body: "Every review, organized and ready to showcase, the moment it's submitted.",
  },
];

export function ScrollExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { images, ready, progress } = useFramePreloader();
  const { scrollTo } = useSmoothScroll();

  return (
    <>
      <Loader progress={progress} ready={ready} />
      <HeroStandalone />
      <CanvasStage containerRef={containerRef} imagesRef={images} ready={ready} />

      <div
        id="scroll-experience"
        ref={containerRef}
        className="relative h-[600vh] md:h-[900vh]"
      >
        <ScrollSection topPercent={15} align="left" animation="slide-left">
          <span
            data-beat-child
            className="mb-5 block text-xs font-medium tracking-[0.25em] text-neutral-400 uppercase"
          >
            001 / The problem
          </span>
          <h2
            data-beat-child
            className="text-4xl leading-[1.05] font-semibold tracking-tight text-neutral-900 md:text-5xl"
          >
            Reviews don&apos;t happen by accident.
          </h2>
          <p data-beat-child className="mt-5 text-lg text-neutral-500">
            Customers mean to leave feedback — then they forget, or they
            can&apos;t find where to do it. Businesses are left guessing how
            people actually feel about their visit.
          </p>
        </ScrollSection>

        <ScrollSection
          id="how-it-works"
          topPercent={31}
          align="right"
          animation="slide-right"
        >
          <span
            data-beat-child
            className="mb-5 block text-xs font-medium tracking-[0.25em] text-neutral-400 uppercase"
          >
            002 / How it works
          </span>
          <h2
            data-beat-child
            className="text-4xl leading-[1.05] font-semibold tracking-tight text-neutral-900 md:text-5xl"
          >
            Scan. Review. Done.
          </h2>
          <div className="mt-7 flex flex-col gap-5">
            {steps.map((step) => (
              <div data-beat-child key={step.title} className="flex items-start gap-4">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white">
                  <step.icon className="size-4" strokeWidth={2} />
                </span>
                <div>
                  <p className="font-medium text-neutral-900">{step.title}</p>
                  <p className="mt-1 text-sm text-neutral-500">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollSection>

        <ScrollSection topPercent={47} align="left" animation="scale-up">
          <span
            data-beat-child
            className="mb-5 block text-xs font-medium tracking-[0.25em] text-neutral-400 uppercase"
          >
            003 / Platform
          </span>
          <h2
            data-beat-child
            className="text-4xl leading-[1.05] font-semibold tracking-tight text-neutral-900 md:text-5xl"
          >
            One dashboard.
            <br />
            Every location.
          </h2>
          <p data-beat-child className="mt-5 text-lg text-neutral-500">
            Multi-tenant from day one — every business gets its own private
            workspace on the same platform, with data that never crosses over.
          </p>
        </ScrollSection>

        <StatsOverlay topPercent={63} />

        <Marquee containerRef={containerRef} />

        <ScrollSection
          topPercent={94}
          align="center"
          animation="clip-reveal"
          persist
        >
          <h2
            data-beat-child
            className="text-4xl leading-[1.05] font-semibold tracking-tight text-neutral-900 md:text-6xl"
          >
            Ready to turn every visit into a review?
          </h2>
          <p data-beat-child className="mx-auto mt-5 max-w-md text-lg text-neutral-500">
            Join the waitlist and be first to bring ReviewHub to your business.
          </p>
          <div data-beat-child className="mt-8">
            <Button
              size="lg"
              className="h-12 rounded-full px-8 text-base"
              onClick={() => scrollTo("#waitlist")}
            >
              Get early access
            </Button>
          </div>
        </ScrollSection>
      </div>
    </>
  );
}
