"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Menu, Sparkle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { useAuthStore } from "@/lib/auth/store";
import { MarketingUserMenu } from "@/components/auth/MarketingUserMenu";

const navLinks = [
  { label: "Directory", href: "/businesses", isRoute: true },
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Industries", href: "#industries" },
  { label: "Pricing", href: "#pricing" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const { scrollTo } = useSmoothScroll();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const showLoggedIn = hasHydrated && isAuthenticated;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled ? "border-b border-neutral-200 bg-white/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <button
          onClick={() => scrollTo(0)}
          className="flex items-center gap-2 text-sm font-semibold tracking-tight text-neutral-900"
        >
          <span className="flex size-7 items-center justify-center rounded-md bg-neutral-900 text-white">
            <Sparkle className="size-3.5" strokeWidth={2.4} />
          </span>
          ReviewHub
        </button>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) =>
            link.isRoute ? (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
              >
                {link.label}
              </Link>
            ) : (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href, -80)}
                className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
              >
                {link.label}
              </button>
            )
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {showLoggedIn ? (
            <>
              <Button
                nativeButton={false}
                variant="ghost"
                size="icon"
                render={<Link href="/dashboard/notifications" />}
              >
                <Bell className="size-4" />
                <span className="sr-only">Notifications</span>
              </Button>
              <Button nativeButton={false} className="rounded-full px-5" render={<Link href="/dashboard" />}>
                Dashboard
              </Button>
              <MarketingUserMenu />
            </>
          ) : (
            <>
              <Button nativeButton={false} variant="ghost" render={<Link href="/login" />}>
                Login
              </Button>
              <Button nativeButton={false} className="rounded-full px-5" render={<Link href="/register" />}>
                Get Started
              </Button>
            </>
          )}
        </div>

        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" />}>
            <Menu className="size-5" />
            <span className="sr-only">Open menu</span>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle>ReviewHub</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-1 px-4">
              {navLinks.map((link) =>
                link.isRoute ? (
                  <SheetClose
                    key={link.href}
                    render={
                      <Link
                        href={link.href}
                        className="rounded-md px-2 py-2.5 text-left text-sm text-neutral-600 hover:bg-neutral-100"
                      />
                    }
                  >
                    {link.label}
                  </SheetClose>
                ) : (
                  <SheetClose
                    key={link.href}
                    render={
                      <button
                        onClick={() => scrollTo(link.href, -80)}
                        className="rounded-md px-2 py-2.5 text-left text-sm text-neutral-600 hover:bg-neutral-100"
                      />
                    }
                  >
                    {link.label}
                  </SheetClose>
                )
              )}
            </div>
            <div className="mt-2 flex flex-col gap-2 px-4 pb-4">
              {showLoggedIn ? (
                <SheetClose render={<Button nativeButton={false} className="w-full rounded-full" render={<Link href="/dashboard" />} />}>
                  Dashboard
                </SheetClose>
              ) : (
                <>
                  <SheetClose render={<Button nativeButton={false} variant="outline" className="w-full rounded-full" render={<Link href="/login" />} />}>
                    Login
                  </SheetClose>
                  <SheetClose render={<Button nativeButton={false} className="w-full rounded-full" render={<Link href="/register" />} />}>
                    Get Started
                  </SheetClose>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
