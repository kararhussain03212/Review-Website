import Link from "next/link";
import { Bell, Sparkle } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Directory", href: "/businesses" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Blog", href: "/blog" },
];

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 bg-neutral-900">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white">
          <span className="flex size-7 items-center justify-center rounded-md bg-emerald-500 text-neutral-900">
            <Sparkle className="size-3.5" strokeWidth={2.4} />
          </span>
          ReviewHub
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-neutral-200 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/notifications"
            className="hidden text-neutral-200 transition-colors hover:text-white sm:inline-flex"
          >
            <Bell className="size-4.5" strokeWidth={1.75} />
            <span className="sr-only">Notifications</span>
          </Link>
          <Link
            href="/login"
            className="hidden text-sm text-neutral-200 transition-colors hover:text-white sm:inline-flex"
          >
            Log in
          </Link>
          <Button
            className="rounded-full bg-indigo-400 px-5 text-sm text-neutral-900 hover:bg-indigo-300"
            render={<Link href="/register" />}
          >
            For businesses
          </Button>
        </div>
      </div>
    </header>
  );
}
