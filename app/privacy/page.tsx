import type { Metadata } from "next";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";

export const metadata: Metadata = { title: "Privacy Policy — ReviewHub" };

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-6 pt-32 pb-20">
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-neutral-900">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-neutral-500">
          This is a placeholder Privacy Policy page. Full policy details will be published before
          ReviewHub is generally available.
        </p>
      </main>
      <Footer />
    </>
  );
}
