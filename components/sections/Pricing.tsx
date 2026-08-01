import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { WaitlistScrollButton } from "@/components/waitlist/WaitlistScrollButton";

const tiers = [
  {
    name: "Starter",
    price: "$19",
    period: "/mo",
    description: "For a single location just getting started with reviews.",
    features: [
      "1 business location",
      "1 QR review page",
      "Unlimited reviews",
      "Centralized dashboard",
    ],
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$49",
    period: "/mo",
    description: "For growing businesses that want full control over their brand.",
    features: [
      "Up to 5 locations",
      "Customizable review pages",
      "Shareable review widgets",
      "Priority support",
    ],
    highlighted: true,
  },
  {
    name: "Multi-Location",
    price: "Let's talk",
    period: "",
    description: "For chains and franchises managing many locations at once.",
    features: [
      "Unlimited locations",
      "Team roles & permissions",
      "Dedicated onboarding",
      "Custom integrations",
    ],
    highlighted: false,
  },
];

const faqs = [
  {
    q: "Is ReviewHub available yet?",
    a: "ReviewHub is in pre-launch. Joining the waitlist gets you early access and locks in launch pricing.",
  },
  {
    q: "Do customers need to download an app?",
    a: "No. Customers scan the QR code and leave a review directly in their browser — no app required.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes. You'll be able to upgrade, downgrade, or add locations at any time from your dashboard.",
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="bg-white px-6 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <RevealGroup className="mx-auto max-w-2xl text-center">
          <RevealItem>
            <span className="text-xs font-medium tracking-[0.25em] text-neutral-400 uppercase">
              Pricing
            </span>
          </RevealItem>
          <RevealItem>
            <h2 className="mt-4 text-4xl leading-[1.05] font-semibold tracking-tight text-neutral-900 md:text-5xl">
              Simple pricing, ready before launch
            </h2>
          </RevealItem>
          <RevealItem>
            <p className="mt-5 text-lg text-neutral-500">
              ReviewHub hasn&apos;t launched yet — these plans give you a
              preview of what&apos;s coming. Join the waitlist to lock in
              early pricing.
            </p>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <RevealItem key={tier.name}>
              <div
                className={`flex h-full flex-col rounded-2xl border p-8 ${
                  tier.highlighted
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-200 bg-white text-neutral-900"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{tier.name}</h3>
                  {tier.highlighted && (
                    <Badge className="bg-white text-neutral-900 hover:bg-white">
                      Most popular
                    </Badge>
                  )}
                </div>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight">
                    {tier.price}
                  </span>
                  <span
                    className={
                      tier.highlighted ? "text-neutral-300" : "text-neutral-500"
                    }
                  >
                    {tier.period}
                  </span>
                </div>
                <p
                  className={`mt-3 text-sm ${
                    tier.highlighted ? "text-neutral-300" : "text-neutral-500"
                  }`}
                >
                  {tier.description}
                </p>

                <ul className="mt-7 flex flex-col gap-3">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className={`mt-0.5 size-4 shrink-0 ${
                          tier.highlighted ? "text-white" : "text-neutral-900"
                        }`}
                      />
                      <span
                        className={
                          tier.highlighted ? "text-neutral-200" : "text-neutral-600"
                        }
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <WaitlistScrollButton
                    className={`w-full rounded-full ${
                      tier.highlighted
                        ? "bg-white text-neutral-900 hover:bg-neutral-100"
                        : ""
                    }`}
                    variant={tier.highlighted ? undefined : "outline"}
                  >
                    Join the waitlist
                  </WaitlistScrollButton>
                </div>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        <RevealGroup className="mx-auto mt-28 max-w-2xl">
          <RevealItem>
            <h3 className="text-center text-2xl font-semibold tracking-tight text-neutral-900">
              Frequently asked questions
            </h3>
          </RevealItem>
          <RevealItem>
            <Accordion className="mt-8">
              {faqs.map((faq, i) => (
                <AccordionItem key={faq.q} value={`faq-${i}`}>
                  <AccordionTrigger className="py-4 text-base">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-neutral-500">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
