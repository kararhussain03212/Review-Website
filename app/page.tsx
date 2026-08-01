import { Header } from "@/components/sections/Header";
import { ScrollExperience } from "@/components/hero/ScrollExperience";
import { Features } from "@/components/sections/Features";
import { IndustriesServed } from "@/components/sections/IndustriesServed";
import { Pricing } from "@/components/sections/Pricing";
import { WaitlistSection } from "@/components/waitlist/WaitlistSection";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main className="bg-white">
        <ScrollExperience />
        <Features />
        <IndustriesServed />
        <Pricing />
        <WaitlistSection />
        <Footer />
      </main>
    </>
  );
}
