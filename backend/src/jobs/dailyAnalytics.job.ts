import cron from "node-cron";
import { Business } from "../models/Business.js";
import { Review } from "../models/Review.js";
import { QrScan } from "../models/QrScan.js";
import { Analytics } from "../models/Analytics.js";

function dayRange(date: Date) {
  const start = new Date(date);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

/**
 * Computes and upserts one Analytics row per active business for `forDate`
 * (defaults to yesterday, UTC). Exported standalone (not just the cron
 * callback) so it can be triggered manually or from tests without waiting
 * for the schedule.
 */
export async function runDailyAnalyticsJob(forDate: Date = new Date(Date.now() - 24 * 60 * 60 * 1000)) {
  const { start, end } = dayRange(forDate);
  const businesses = await Business.find({ status: "published" }).select("_id");

  for (const business of businesses) {
    const businessId = business._id;

    const [reviewsReceived, reviewsPublished, ratingAgg, qrScans] = await Promise.all([
      Review.countDocuments({ businessId, createdAt: { $gte: start, $lt: end } }),
      Review.countDocuments({
        businessId,
        status: "published",
        updatedAt: { $gte: start, $lt: end },
      }),
      Review.aggregate([
        { $match: { businessId, status: "published", createdAt: { $lt: end } } },
        { $group: { _id: null, avg: { $avg: "$rating" } } },
      ]),
      QrScan.countDocuments({ businessId, timestamp: { $gte: start, $lt: end } }),
    ]);

    const averageRating = ratingAgg[0]?.avg ? Math.round(ratingAgg[0].avg * 10) / 10 : 0;

    await Analytics.findOneAndUpdate(
      { businessId, date: start },
      {
        businessId,
        date: start,
        reviewsReceived,
        reviewsPublished,
        averageRating,
        qrScans,
        // No distinct-visitor tracking exists yet — scans are the closest proxy available.
        visitors: qrScans,
      },
      { upsert: true, new: true }
    );
  }

  return businesses.length;
}

let scheduled = false;

/** Call once from server.ts after the DB connects. Idempotent. */
export function scheduleDailyAnalyticsJob() {
  if (scheduled) return;
  scheduled = true;
  // 00:05 UTC every day.
  cron.schedule("5 0 * * *", () => {
    runDailyAnalyticsJob().catch((err) => console.error("[analytics-job] failed:", err));
  });
}
