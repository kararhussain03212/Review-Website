"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function WaitlistScrollButton(props: ComponentProps<typeof Button>) {
  const { scrollTo } = useSmoothScroll();
  return <Button {...props} onClick={() => scrollTo("#waitlist")} />;
}
