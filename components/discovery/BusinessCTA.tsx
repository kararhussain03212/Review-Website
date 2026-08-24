import Link from "next/link";
import { Button } from "@/components/ui/button";

export function BusinessCTA() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-10 text-background sm:px-10">
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-heading text-2xl font-semibold">Own a Business?</p>
            <p className="mt-2 max-w-md text-background/80">
              Get discovered by local customers and start collecting trusted reviews.
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
            <Button
              size="lg"
              className="rounded-full bg-background px-6 text-foreground hover:bg-background/90"
              render={<Link href="/register" />}
            >
              List Your Business
            </Button>
            <p className="text-sm text-background/70">
              Already have a business?{" "}
              <Link href="/login" className="font-medium text-background underline underline-offset-2">
                Business Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
