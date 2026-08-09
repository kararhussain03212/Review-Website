"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MapPin, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PageTransition } from "@/components/dashboard/page-transition";
import { ChartCard } from "@/components/dashboard/chart-card";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";
import { QrCard } from "@/components/dashboard/qr-card";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
// Per-location scan breakdown isn't tracked by the backend yet (only
// aggregate scans-per-QR-code are) — this table/chart still uses mock data.
import { qrLocations, qrScansTrend } from "@/lib/dashboard/mock-qr";
import { fetchQrCodes } from "@/lib/api/qr-codes";
import { formatNumber } from "@/lib/dashboard/format";

export default function QrCodesPage() {
  const { data: qrCodes } = useQuery({ queryKey: ["qr-codes"], queryFn: fetchQrCodes });
  const totalScans = qrCodes?.reduce((sum, qr) => sum + qr.scans, 0) ?? 0;
  const mockLocationScans = qrLocations.reduce((sum, loc) => sum + loc.scans, 0);

  return (
    <PageTransition>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          QR Codes
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage the QR codes that turn visits into reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
        <QrCard />

        <ChartCard
          title="Scan activity"
          description={`${formatNumber(totalScans)} total scans across all locations`}
          height={220}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={qrScansTrend} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
              <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-muted)" }} />
              <Bar dataKey="scans" name="Scans" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Scans by location</CardTitle>
          <CardDescription>How each location&apos;s QR code is performing</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Location</TableHead>
                <TableHead>Scans</TableHead>
                <TableHead>Conversion</TableHead>
                <TableHead className="text-right">Share</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {qrLocations.map((location) => (
                <TableRow key={location.id}>
                  <TableCell className="font-medium text-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-muted-foreground" />
                      {location.name}
                    </span>
                  </TableCell>
                  <TableCell>{formatNumber(location.scans)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="gap-1 text-emerald-600 dark:text-emerald-400">
                      <TrendingUp className="size-3" />
                      {location.conversion}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {Math.round((location.scans / mockLocationScans) * 100)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
