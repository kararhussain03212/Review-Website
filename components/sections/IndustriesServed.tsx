import {
  Utensils,
  Coffee,
  Hotel,
  Scissors,
  Dumbbell,
  ShoppingBag,
  Pill,
  HeartPulse,
} from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";

const industries = [
  { icon: Utensils, label: "Restaurants" },
  { icon: Coffee, label: "Cafés" },
  { icon: Hotel, label: "Hotels" },
  { icon: Scissors, label: "Salons" },
  { icon: Dumbbell, label: "Gyms" },
  { icon: ShoppingBag, label: "Retail stores" },
  { icon: Pill, label: "Pharmacies" },
  { icon: HeartPulse, label: "Clinics" },
];

export function IndustriesServed() {
  return (
    <section id="industries" className="bg-neutral-50 px-6 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <RevealGroup className="mx-auto max-w-2xl text-center">
          <RevealItem>
            <span className="text-xs font-medium tracking-[0.25em] text-neutral-400 uppercase">
              Industries served
            </span>
          </RevealItem>
          <RevealItem>
            <h2 className="mt-4 text-4xl leading-[1.05] font-semibold tracking-tight text-neutral-900 md:text-5xl">
              Built for local business, in every form
            </h2>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {industries.map((industry) => (
            <RevealItem key={industry.label}>
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-6 py-8 text-center transition-colors hover:border-neutral-300">
                <span className="flex size-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
                  <industry.icon className="size-5" strokeWidth={1.8} />
                </span>
                <p className="text-sm font-medium text-neutral-800">
                  {industry.label}
                </p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
