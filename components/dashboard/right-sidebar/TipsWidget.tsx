import { Lightbulb } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const tips = [
  "Replying to reviews within 24 hours boosts customer satisfaction scores by up to 12%.",
  "Print your QR code at the table and next to the register to capture more scans.",
  "Businesses that reply to negative reviews see 33% higher return-visit rates.",
];

export function TipsWidget() {
  const tip = tips[new Date("2026-08-01").getDate() % tips.length];

  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="size-4 text-amber-500" />
          Tip for you
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{tip}</p>
      </CardContent>
    </Card>
  );
}
