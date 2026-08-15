import Link from "next/link";
import { Sparkle } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const columns = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Features", href: "/#features" },
      { label: "Industries", href: "/#industries" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: undefined },
      { label: "Contact", href: undefined },
      { label: "Careers", href: undefined },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-white px-6 pt-20 pb-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-neutral-900">
              <span className="flex size-7 items-center justify-center rounded-md bg-neutral-900 text-white">
                <Sparkle className="size-3.5" strokeWidth={2.4} />
              </span>
              ReviewHub
            </div>
            <p className="mt-4 text-sm text-neutral-500">
              QR-powered review collection for restaurants, cafés, salons,
              clinics, and every local business in between.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-16">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-sm font-medium text-neutral-900">{col.title}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {col.links.map((link) =>
                    link.href ? (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ) : (
                      <li key={link.label}>
                        <span className="cursor-default text-sm text-neutral-500">
                          {link.label}
                        </span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Separator className="mt-16" />

        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-sm text-neutral-400 sm:flex-row">
          <p>© {new Date().getFullYear()} ReviewHub. All rights reserved.</p>
          <p>Join today — no waitlist required.</p>
        </div>
      </div>
    </footer>
  );
}
