import { Redis } from "ioredis";
import { env } from "./env.js";

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

redis.on("error", (err: Error) => {
  console.error("[redis] connection error:", err.message);
});

export async function connectRedis() {
  await redis.connect();
  console.log("[redis] connected");
  return redis;
}
