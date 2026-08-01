import {
  QrCode,
  LayoutDashboard,
  Palette,
  ShieldCheck,
  Star,
  Zap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";

const features = [
  {
    icon: QrCode,
    title: "Instant QR generation",
    body: "Spin up a unique, trackable QR code for every business location in seconds — no design work required.",
  },
  {
    icon: LayoutDashboard,
    title: "One centralized dashboard",
    body: "See every review, from every location, the moment it comes in — no more checking five different sites.",
  },
  {
    icon: ShieldCheck,
    title: "True multi-tenancy",
    body: "Every business gets its own private workspace. Same platform, zero data crossover between accounts.",
  },
  {
    icon: Palette,
    title: "Customizable review pages",
    body: "Match your review page to your brand — logo, colors, and the questions that matter to your business.",
  },
  {
    icon: Star,
    title: "Showcase your best reviews",
    body: "Turn great feedback into social proof with shareable, embeddable review widgets for your site.",
  },
  {
    icon: Zap,
    title: "Built for every business type",
    body: "From a single café to a multi-location chain — ReviewHub scales with restaurants, clinics, gyms, and more.",
  },
];

export function Features() {
  return (
    <section id="features" className="bg-white px-6 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <RevealGroup className="mx-auto max-w-2xl text-center">
          <RevealItem>
            <span className="text-xs font-medium tracking-[0.25em] text-neutral-400 uppercase">
              Features
            </span>
          </RevealItem>
          <RevealItem>
            <h2 className="mt-4 text-4xl leading-[1.05] font-semibold tracking-tight text-neutral-900 md:text-5xl">
              Everything a business needs to collect reviews
            </h2>
          </RevealItem>
          <RevealItem>
            <p className="mt-5 text-lg text-neutral-500">
              ReviewHub replaces scattered links and forgotten follow-ups with
              one simple system built for local businesses.
            </p>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <RevealItem key={feature.title}>
              <Card className="h-full rounded-2xl border-0 bg-neutral-50 py-8 ring-0">
                <CardContent className="px-8">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-neutral-900 text-white">
                    <feature.icon className="size-5" strokeWidth={2} />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold text-neutral-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-[0.95rem] leading-relaxed text-neutral-500">
                    {feature.body}
                  </p>
                </CardContent>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
