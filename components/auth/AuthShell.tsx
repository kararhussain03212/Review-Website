import Link from "next/link";
import { Sparkle } from "lucide-react";
import { PageTransition } from "@/components/dashboard/page-transition";

interface AuthShellProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-foreground p-10 text-background lg:flex">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-md bg-background text-foreground">
            <Sparkle className="size-3.5" strokeWidth={2.4} />
          </span>
          ReviewHub
        </Link>
        <div>
          <p className="font-heading text-2xl leading-snug font-semibold tracking-tight">
            Every scan. Every review. One dashboard.
          </p>
          <p className="mt-3 max-w-sm text-sm text-background/70">
            Join the businesses turning QR-code check-ins into a steady stream of customer reviews.
          </p>
        </div>
        <p className="text-xs text-background/50">© {new Date().getFullYear()} ReviewHub</p>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="mb-8 flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground lg:hidden"
          >
            <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-background">
              <Sparkle className="size-3.5" strokeWidth={2.4} />
            </span>
            ReviewHub
          </Link>
          <PageTransition>
            <div>
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
            </div>
            {children}
          </PageTransition>
        </div>
      </div>
    </div>
  );
}
