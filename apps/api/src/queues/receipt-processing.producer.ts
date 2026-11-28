
import type { Job } from "bullmq";

import {
  receiptProcessingQueue,
  type ReceiptProcessingJob,
} from "./receipt-processing.queue.js";

export const enqueueReceiptProcessing = async (
  payload: ReceiptProcessingJob,
): Promise<Job<ReceiptProcessingJob>> => {
  const job = await receiptProcessingQueue.add(
    "process-receipt",
    payload,
    {
      jobId: `${payload.tenantId}-${payload.receiptId}`,
    },
  );

  return job;
};
