
import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("REDIS_URL environment variable is missing");
}

export const workerRedis = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  retryStrategy(times) {
    return Math.min(times * 500, 5000);
  },
});

workerRedis.on("connect", () => {
  console.info("Worker Redis connection established");
});

workerRedis.on("ready", () => {
  console.info("Worker Redis is ready");
});

workerRedis.on("error", (error) => {
  console.error("Worker Redis connection error:", error.message);
});

workerRedis.on("close", () => {
  console.warn("Worker Redis connection closed");
});

export const disconnectWorkerRedis = async (): Promise<void> => {
  if (workerRedis.status === "end") return;

  await workerRedis.quit();
};
