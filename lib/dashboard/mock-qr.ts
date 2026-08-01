import type { QrLocation } from "./types";

export const qrLocations: QrLocation[] = [
  { id: "loc-downtown", name: "Downtown", scans: 2314, conversion: 38 },
  { id: "loc-riverside", name: "Riverside", scans: 1802, conversion: 33 },
  { id: "loc-north-loop", name: "North Loop", scans: 1346, conversion: 29 },
];

export const businessReviewUrl = "https://reviewhub.app/r/bellas-bistro";

export const qrScansTrend = [
  { label: "Mon", scans: 142 },
  { label: "Tue", scans: 168 },
  { label: "Wed", scans: 155 },
  { label: "Thu", scans: 190 },
  { label: "Fri", scans: 248 },
  { label: "Sat", scans: 302 },
  { label: "Sun", scans: 261 },
];
