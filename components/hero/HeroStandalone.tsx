"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

const headline = ["Every scan.", "Every review.", "One dashboard."];

export function HeroStandalone() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -40]);

  return (
    <section
      ref={heroRef}
      className="relative z-20 flex h-dvh flex-col items-center justify-center overflow-hidden bg-white px-6 text-center"
    >
      <motion.div style={{ opacity, scale, y }} className="flex flex-col items-center">
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-medium tracking-wide text-neutral-500 uppercase"
        >
          <QrCode className="size-3.5" strokeWidth={2} />
          Review collection for local business
        </motion.span>

        <h1 className="max-w-4xl text-[13vw] leading-[0.98] font-semibold tracking-tight text-neutral-900 sm:text-[9vw] md:text-[6.4rem]">
          {headline.map((line, i) => (
            <motion.span
              key={line}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              {line}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55, ease: "easeOut" }}
          className="mt-8 max-w-xl text-lg text-neutral-500 sm:text-xl"
        >
          ReviewHub turns a single QR code into a steady stream of customer
          reviews — collected, organized, and shown off from one dashboard.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7, ease: "easeOut" }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Button
            nativeButton={false}
            size="lg"
            className="h-12 rounded-full px-8 text-base"
            render={<Link href="/register" />}
          >
            Start Free Trial
          </Button>
          <Button
            nativeButton={false}
            size="lg"
            variant="ghost"
            className="h-12 rounded-full px-8 text-base text-neutral-600 hover:text-neutral-900"
            render={<Link href="/businesses" />}
          >
            Browse Businesses
          </Button>
        </motion.div>
      </motion.div>

      <motion.button
        aria-label="Scroll to explore"
        onClick={() => scrollTo("#scroll-experience")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.1 }}
        className="absolute bottom-10 flex flex-col items-center gap-2 text-neutral-400 transition-colors hover:text-neutral-700"
      >
        <span className="text-[0.65rem] font-medium tracking-[0.25em] uppercase">
          Scroll
        </span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="size-4" />
        </motion.span>
      </motion.button>
    </section>
  );
}
