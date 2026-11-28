
import "dotenv/config";

import mongoose from "mongoose";

import { workerRedis, disconnectWorkerRedis } from "./config/redis.js";
import { receiptProcessingWorker } from "./processors/receipt-processing.processor.js";

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  throw new Error("MONGO_URI environment variable is missing");
}

let isShuttingDown = false;

const startWorker = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGO_URI);

    console.info("Worker MongoDB connection established");

    if (workerRedis.status === "wait") {
      await workerRedis.connect();
    }

    await receiptProcessingWorker.waitUntilReady();

    console.info("SpendLine worker is ready");
  } catch (error) {
    console.error("Worker startup failed", error);

    await shutdown("STARTUP_FAILURE");
    process.exitCode = 1;
  }
};

const shutdown = async (signal: string): Promise<void> => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.info(`Received ${signal}. Shutting down worker...`);

  try {
    await receiptProcessingWorker.close();
    await disconnectWorkerRedis();
    await mongoose.disconnect();

    console.info("Worker shutdown completed");
  } catch (error) {
    console.error("Worker shutdown failed", error);
    process.exitCode = 1;
  }
};

process.once("SIGTERM", () => void shutdown("SIGTERM"));
process.once("SIGINT", () => void shutdown("SIGINT"));

void startWorker();

