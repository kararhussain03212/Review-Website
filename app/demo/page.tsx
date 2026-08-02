import type { Metadata } from "next";
import Link from "next/link";
import { Star, TrendingUp, QrCode, MessageSquare } from "lucide-react";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Demo — ReviewHub" };

const previewStats = [
  { label: "Total Reviews", value: "1,284", icon: MessageSquare },
  { label: "Average Rating", value: "4.7", icon: Star },
  { label: "QR Code Scans", value: "5,462", icon: QrCode },
  { label: "Monthly Growth", value: "16%", icon: TrendingUp },
];

const previewReviews = [
  { name: "James Okafor", rating: 3, text: "The wood-fired margherita is the best I've had outside of Naples." },
  { name: "Daniel Kim", rating: 4, text: "Cozy atmosphere, quick service, and the tiramisu is worth the trip alone." },
  { name: "Marcus Webb", rating: 5, text: "Booked a table for six on a Friday and they handled it perfectly." },
];

export default function DemoPage() {
  return (
    <>
      <Header />
      <main className="bg-white px-6 pt-32 pb-20">
        <div className="mx-auto max-w-4xl text-center">
          <Badge variant="secondary" className="mx-auto">
            Product preview
          </Badge>
          <h1 className="font-heading mt-4 text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl">
            See ReviewHub in action
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-neutral-500">
            A quick look at the dashboard your business gets — reviews, QR scans, and performance
            in one place.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl gap-6 sm:grid-cols-2">
          {previewStats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <stat.icon className="size-5 text-foreground" strokeWidth={2} />
                </span>
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mx-auto mt-6 max-w-4xl">
          <CardHeader>
            <CardTitle>Recent reviews</CardTitle>
            <CardDescription>A snapshot of what customers are saying</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {previewReviews.map((review) => (
              <div key={review.name} className="flex flex-col gap-1 border-t border-border pt-4 first:border-t-0 first:pt-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{review.name}</span>
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={
                          i < review.rating
                            ? "size-3.5 fill-foreground text-foreground"
                            : "size-3.5 text-muted-foreground"
                        }
                      />
                    ))}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{review.text}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="mx-auto mt-16 flex max-w-4xl flex-col items-center gap-3 text-center">
          <p className="text-lg font-medium text-foreground">Ready to collect reviews like these?</p>
          <Button
            nativeButton={false}
            size="lg"
            className="h-12 rounded-full px-8 text-base"
            render={<Link href="/register" />}
          >
            Start Free Trial
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
