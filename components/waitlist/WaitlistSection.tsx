import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { WaitlistForm } from "@/components/waitlist/WaitlistForm";

export function WaitlistSection() {
  return (
    <section id="waitlist" className="bg-neutral-50 px-6 py-28 md:py-36">
      <div className="mx-auto max-w-2xl text-center">
        <RevealGroup>
          <RevealItem>
            <span className="text-xs font-medium tracking-[0.25em] text-neutral-400 uppercase">
              Early access
            </span>
          </RevealItem>
          <RevealItem>
            <h2 className="mt-4 text-4xl leading-[1.05] font-semibold tracking-tight text-neutral-900 md:text-5xl">
              Get early access to ReviewHub
            </h2>
          </RevealItem>
          <RevealItem>
            <p className="mt-5 text-lg text-neutral-500">
              Be the first to bring QR-powered review collection to your
              business. No credit card, no commitment — just an email.
            </p>
          </RevealItem>
          <RevealItem className="mt-10">
            <WaitlistForm />
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
