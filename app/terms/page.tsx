import type { Metadata } from "next";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";

export const metadata: Metadata = { title: "Terms of Service — ReviewHub" };

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-6 pt-32 pb-20">
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-neutral-900">
          Terms of Service
        </h1>
        <p className="mt-4 text-sm text-neutral-500">
          This is a placeholder Terms of Service page. Full terms will be published before
          ReviewHub is generally available.
        </p>
      </main>
      <Footer />
    </>
  );
}
