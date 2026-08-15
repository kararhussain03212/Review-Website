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
  const [sheetOpen, setSheetOpen] = useState(false);
  const { scrollTo } = useSmoothScroll();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const showLoggedIn = hasHydrated && isAuthenticated;

  const closeSheet = () => setSheetOpen(false);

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
          className="flex items-center gap-1.5 text-xs md:text-sm font-semibold tracking-tight text-neutral-900 shrink-0"
        >
          <span className="flex size-6 md:size-7 items-center justify-center rounded-md bg-neutral-900 text-white">
            <Sparkle className="size-3 md:size-3.5" strokeWidth={2.4} />
          </span>
          ReviewHub
        </button>

        <nav className="hidden items-center gap-3 md:gap-8 md:flex lg:gap-8">
          {navLinks.map((link) =>
            link.isRoute ? (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs sm:text-sm text-neutral-500 transition-colors hover:text-neutral-900 whitespace-nowrap"
              >
                {link.label}
              </Link>
            ) : (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href, -80)}
                className="text-xs sm:text-sm text-neutral-500 transition-colors hover:text-neutral-900 whitespace-nowrap"
              >
                {link.label}
              </button>
            )
          )}
        </nav>

        <div className="hidden items-center gap-1 md:gap-2 md:flex">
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
              <Button nativeButton={false} className="rounded-full px-3 md:px-5 text-sm" render={<Link href="/dashboard" />}>
                Dashboard
              </Button>
              <MarketingUserMenu />
            </>
          ) : (
            <>
              <Button nativeButton={false} variant="ghost" size="sm" render={<Link href="/login" />}>
                Login
              </Button>
              <Button nativeButton={false} className="rounded-full px-3 md:px-5 text-sm" render={<Link href="/register" />}>
                Get Started
              </Button>
            </>
          )}
        </div>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger
            render={
              <button className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-neutral-900 hover:bg-neutral-100 transition-colors" />
            }
          >
            <Menu className="size-5" strokeWidth={1.5} />
            <span className="sr-only">Open menu</span>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle>ReviewHub</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-1 px-4">
              {navLinks.map((link) =>
                link.isRoute ? (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeSheet}
                    className="rounded-md px-2 py-2.5 text-left text-sm text-neutral-600 hover:bg-neutral-100"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <button
                    key={link.href}
                    onClick={() => {
                      scrollTo(link.href, -80);
                      closeSheet();
                    }}
                    className="rounded-md px-2 py-2.5 text-left text-sm text-neutral-600 hover:bg-neutral-100"
                  >
                    {link.label}
                  </button>
                )
              )}
            </div>
            <div className="mt-2 flex flex-col gap-2 px-4 pb-4">
              {showLoggedIn ? (
                <Button
                  nativeButton={false}
                  className="w-full rounded-full"
                  render={<Link href="/dashboard" onClick={closeSheet} />}
                >
                  Dashboard
                </Button>
              ) : (
                <>
                  <Button
                    nativeButton={false}
                    variant="outline"
                    className="w-full rounded-full"
                    render={<Link href="/login" onClick={closeSheet} />}
                  >
                    Login
                  </Button>
                  <Button
                    nativeButton={false}
                    className="w-full rounded-full"
                    render={<Link href="/register" onClick={closeSheet} />}
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
