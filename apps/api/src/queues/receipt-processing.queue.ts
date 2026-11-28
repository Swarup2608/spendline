
import { Queue } from "bullmq";
import { redis } from "../config/redis.js";

export const RECEIPT_PROCESSING_QUEUE =
  "receipt-processing";

export interface ReceiptProcessingJob {
  tenantId: string;
  organizationId: string;
  expenseId: string;
  receiptId: string;
  uploadedBy: string;
}

export const receiptProcessingQueue =
  new Queue<ReceiptProcessingJob>(
    RECEIPT_PROCESSING_QUEUE,
    {
      connection: redis,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
        removeOnComplete: {
          age: 24 * 60 * 60,
          count: 1000,
        },
        removeOnFail: false,
      },
    },
  );
