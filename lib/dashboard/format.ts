// Fixed reference "now" so relative timestamps render identically on the
// server and the client (avoids hydration mismatches from real-time clocks).
const NOW = new Date("2026-08-01T09:00:00-05:00").getTime();

export function formatRelativeTime(iso: string): string {
  const diffMs = NOW - new Date(iso).getTime();
  const diffMin = Math.round(diffMs / 60000);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function daysSince(iso: string): number {
  return Math.floor((NOW - new Date(iso).getTime()) / (24 * 60 * 60 * 1000));
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatStatValue(
  value: number,
  format: "number" | "percent" | "rating"
): string {
  if (format === "percent") return `${value}%`;
  if (format === "rating") return value.toFixed(1);
  return formatNumber(Math.round(value));
}
