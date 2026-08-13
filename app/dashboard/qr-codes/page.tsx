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
import { AlertCircle, QrCode as QrCodeIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PageTransition } from "@/components/dashboard/page-transition";
import { ChartCard } from "@/components/dashboard/chart-card";
import { ChartCardSkeleton } from "@/components/dashboard/skeletons/chart-card-skeleton";
import { TableSkeleton } from "@/components/dashboard/skeletons/table-skeleton";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";
import { QrCard } from "@/components/dashboard/qr-card";
import { EmptyState } from "@/components/dashboard/empty-state";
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
import { fetchQrCodes, fetchQrScanTrend } from "@/lib/api/qr-codes";
import { formatNumber } from "@/lib/dashboard/format";
import { ApiError } from "@/lib/api/client";

export default function QrCodesPage() {
  const {
    data: qrCodes,
    isPending: qrCodesPending,
    isError: qrCodesError,
    error: qrCodesErrorObj,
    refetch: refetchQrCodes,
  } = useQuery({ queryKey: ["qr-codes"], queryFn: fetchQrCodes });
  const { data: scanTrend, isPending: trendPending } = useQuery({
    queryKey: ["qr-scan-trend"],
    queryFn: fetchQrScanTrend,
  });
  const totalScans = qrCodes?.reduce((sum, qr) => sum + qr.scans, 0) ?? 0;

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

        {trendPending ? (
          <ChartCardSkeleton height={220} />
        ) : (
          <ChartCard
            title="Scan activity"
            description={`${formatNumber(totalScans)} total scans in the last 7 days`}
            height={220}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scanTrend ?? []} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-muted)" }} />
                <Bar dataKey="scans" name="Scans" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Scans by QR code</CardTitle>
          <CardDescription>How each of your QR codes is performing</CardDescription>
        </CardHeader>
        <CardContent>
          {qrCodesPending ? (
            <TableSkeleton rows={4} />
          ) : qrCodesError ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-12 text-center">
              <AlertCircle className="size-8 text-destructive" strokeWidth={1.6} />
              <p className="text-sm font-medium text-foreground">Couldn&apos;t load your QR codes</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {qrCodesErrorObj instanceof ApiError ? qrCodesErrorObj.message : "Something went wrong. Please try again."}
              </p>
              <button
                onClick={() => refetchQrCodes()}
                className="text-sm font-medium text-foreground underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          ) : qrCodes && qrCodes.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>QR code</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Scans</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {qrCodes.map((qr) => (
                  <TableRow key={qr.id}>
                    <TableCell className="font-medium text-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <QrCodeIcon className="size-3.5 text-muted-foreground" />
                        {qr.name}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{qr.active ? "Active" : "Disabled"}</TableCell>
                    <TableCell>{formatNumber(qr.scans)}</TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {totalScans > 0 ? Math.round((qr.scans / totalScans) * 100) : 0}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={QrCodeIcon}
              title="No QR codes yet"
              description="Generate a QR code above to start tracking scans here."
            />
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
