const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

export const reviewsOverTime = MONTHS.map((label, i) => ({
  label,
  published: [64, 72, 80, 95, 110, 128, 148][i],
  pending: [12, 14, 10, 16, 18, 15, 18][i],
}));

export const ratingDistribution = [
  { label: "5 stars", count: 812 },
  { label: "4 stars", count: 298 },
  { label: "3 stars", count: 104 },
  { label: "2 stars", count: 48 },
  { label: "1 star", count: 22 },
];

export const qrScansOverTime = MONTHS.map((label, i) => ({
  label,
  scans: [520, 610, 680, 745, 860, 970, 1076][i],
}));

export const customerGrowth = MONTHS.map((label, i) => ({
  label,
  newCustomers: [64, 78, 92, 88, 104, 118, 132][i],
  returning: [40, 46, 52, 58, 66, 74, 84][i],
}));

export const monthlyPerformance = MONTHS.map((label, i) => ({
  label,
  scans: [520, 610, 680, 745, 860, 970, 1076][i],
  reviews: [76, 86, 90, 111, 128, 143, 166][i],
  satisfaction: [88, 89, 90, 91, 92, 93, 94][i],
}));

export const responseTimeTrend = MONTHS.map((label, i) => ({
  label,
  hours: [6.2, 5.8, 5.1, 4.6, 3.9, 3.4, 2.8][i],
}));

export const trafficSource = [
  { label: "Table QR", value: 46 },
  { label: "Receipt QR", value: 24 },
  { label: "Direct link", value: 18 },
  { label: "Social", value: 12 },
];

export const sentimentBreakdown = [
  { label: "Positive", value: 78 },
  { label: "Neutral", value: 15 },
  { label: "Negative", value: 7 },
];
