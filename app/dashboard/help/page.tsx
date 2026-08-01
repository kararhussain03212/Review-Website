"use client";

import { toast } from "sonner";
import { LifeBuoy, Mail, MessageCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/dashboard/page-transition";

const FAQS = [
  {
    question: "How do customers leave a review with my QR code?",
    answer:
      "Customers scan your QR code with their phone camera, which opens a simple review form — no app download required. Once submitted, it lands in your Pending Reviews queue.",
  },
  {
    question: "What happens after I approve a review?",
    answer:
      "Approved reviews move to Published Reviews and appear on your public business page, in your review marquee, and in analytics immediately.",
  },
  {
    question: "Can I have multiple QR codes for different locations?",
    answer:
      "Yes. Business and Pro plans support unlimited QR codes, each tracked separately in your QR Codes and Analytics pages.",
  },
  {
    question: "How do I add or remove team members?",
    answer:
      "Go to Employees, click Invite Employee, and enter their email and role. You can suspend or reactivate access at any time from the same page.",
  },
  {
    question: "How do I change my subscription plan?",
    answer:
      "Visit Subscription to compare plans and upgrade or downgrade. Changes take effect at the start of your next billing cycle.",
  },
];

export default function HelpCenterPage() {
  return (
    <PageTransition>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Help Center
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Answers to common questions, plus ways to reach our team.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle>Frequently asked questions</CardTitle>
            <CardDescription>Can&apos;t find what you need? Contact support.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion>
              {FAQS.map((faq) => (
                <AccordionItem key={faq.question} value={faq.question}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LifeBuoy className="size-4 text-muted-foreground" />
              Contact support
            </CardTitle>
            <CardDescription>We typically reply within a few hours.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button
              variant="outline"
              onClick={() => toast.success("Support chat opening...")}
            >
              <MessageCircle /> Start live chat
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.success("Opening your email client")}
            >
              <Mail /> Email support@reviewhub.app
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
