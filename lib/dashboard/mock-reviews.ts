import type { Review, ReviewStatus } from "./types";

const NAMES = [
  "Sarah Mitchell",
  "James Okafor",
  "Priya Nair",
  "Daniel Kim",
  "Isabella Rossi",
  "Marcus Webb",
  "Chloe Bennett",
  "Ahmed Hassan",
  "Laura Chen",
  "Noah Fischer",
  "Emma Rodriguez",
  "Liam O'Connor",
  "Sofia Martinez",
  "Ethan Park",
  "Grace Thompson",
  "Lucas Silva",
];

const LOCATIONS = ["Downtown", "Riverside", "North Loop"];

const TEXTS: Record<ReviewStatus, string[]> = {
  published: [
    "The wood-fired margherita is the best I've had outside of Naples. Staff remembered our order from last time.",
    "Cozy atmosphere, quick service, and the tiramisu is worth the trip alone. Will be back with the whole family.",
    "Booked a table for six on a Friday and they handled it perfectly. The natural wine list is a nice touch.",
    "Consistent quality every visit. My go-to spot for a casual dinner that still feels a little special.",
    "Loved the seasonal pasta special — light, fresh, and the portion size was generous for the price.",
    "Great spot for a business lunch. Fast without feeling rushed, and the espresso is genuinely excellent.",
  ],
  pending: [
    "First visit last night — the bruschetta starter was fantastic, though we waited a bit for our mains.",
    "Really enjoyed the ambiance and the staff were friendly. Would love to see more vegetarian options.",
    "Solid meal overall. The pizza crust had great char but the middle was slightly soggy for my taste.",
    "Came in for a birthday dinner, they brought out a candle unprompted which was a lovely surprise.",
    "Good food, a bit on the pricier side for the portion, but the quality justifies it most of the time.",
  ],
  rejected: [
    "This review contains a competitor link and unrelated promotional content flagged by the spam filter.",
    "Duplicate submission — same wording posted twice within a few minutes from the same session.",
  ],
};

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const DATES = [
  "2026-07-31",
  "2026-07-30",
  "2026-07-29",
  "2026-07-28",
  "2026-07-27",
  "2026-07-25",
  "2026-07-23",
  "2026-07-20",
  "2026-07-18",
  "2026-07-15",
  "2026-07-12",
  "2026-07-10",
  "2026-07-08",
  "2026-07-05",
  "2026-07-02",
  "2026-06-28",
  "2026-06-24",
  "2026-06-20",
  "2026-06-16",
  "2026-06-12",
];

function buildReviews(): Review[] {
  const reviews: Review[] = [];
  let dateIdx = 0;

  const plan: { status: ReviewStatus; count: number; ratingBias: number }[] = [
    { status: "published", count: 20, ratingBias: 4 },
    { status: "pending", count: 10, ratingBias: 4 },
    { status: "rejected", count: 4, ratingBias: 2 },
  ];

  let id = 1;
  for (const { status, count, ratingBias } of plan) {
    for (let i = 0; i < count; i++) {
      const name = pick(NAMES, id + i);
      const rating = (((ratingBias + (i % 3) - 1) - 1) % 5) + 1;
      reviews.push({
        id: `rev-${id}`,
        customerName: name,
        customerInitials: initialsOf(name),
        rating: Math.max(1, Math.min(5, rating)) as Review["rating"],
        text: pick(TEXTS[status], i),
        date: pick(DATES, dateIdx++),
        status,
        location: pick(LOCATIONS, id + i),
        reply: status === "published" && i % 4 === 0
          ? "Thank you so much for the kind words — we'll pass this along to the kitchen team!"
          : undefined,
      });
      id++;
    }
  }

  return reviews;
}

export const reviews: Review[] = buildReviews();

export function reviewsByStatus(status: ReviewStatus): Review[] {
  return reviews.filter((r) => r.status === status);
}
