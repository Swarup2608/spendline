
import "dotenv/config";

import { enqueueReceiptProcessing } from "../queues/receipt-processing.producer.js";
import { receiptProcessingQueue } from "../queues/receipt-processing.queue.js";
import { disconnectRedis } from "../config/redis.js";

const run = async (): Promise<void> => {
  try {
    const job = await enqueueReceiptProcessing({
      tenantId: "test-tenant",
      organizationId: "test-organization",
      expenseId: "test-expense",
      receiptId: `test-receipt-${Date.now()}`,
      uploadedBy: "test-user",
    });

    console.info("Test job enqueued", {
      jobId: job.id,
      queue: job.queueName,
    });
  } finally {
    await receiptProcessingQueue.close();
    await disconnectRedis();
  }
};

void run().catch((error: unknown) => {
  console.error("Queue test failed", error);
  process.exitCode = 1;
});
