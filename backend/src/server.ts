import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import { createApp } from "./app.js";
import { scheduleDailyAnalyticsJob } from "./jobs/dailyAnalytics.job.js";

async function main() {
  await connectDatabase();
  await connectRedis();
  scheduleDailyAnalyticsJob();

  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`[server] ReviewHub API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error("[server] failed to start:", err);
  process.exit(1);
});
