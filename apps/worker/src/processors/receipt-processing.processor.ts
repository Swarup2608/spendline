
import { Worker } from "bullmq";
import { workerRedis } from "../config/redis.js";

const RECEIPT_PROCESSING_QUEUE = "receipt-processing";

interface ReceiptProcessingJob {
  tenantId: string;
  organizationId: string;
  expenseId: string;
  receiptId: string;
  uploadedBy: string;
}

const processReceipt = async (
  job: {
    id?: string;
    data: ReceiptProcessingJob;
  },
): Promise<void> => {
  const {
    tenantId,
    organizationId,
    expenseId,
    receiptId,
    uploadedBy,
  } = job.data;

  console.info("Processing receipt job", {
    jobId: job.id,
    tenantId,
    organizationId,
    expenseId,
    receiptId,
    uploadedBy,
  });

  // Actual receipt processing will be implemented later:
  // 1. Load receipt from MongoDB.
  // 2. Retrieve the uploaded file.
  // 3. Run OCR.
  // 4. Extract receipt fields.
  // 5. Save processing results.
  //
  // Fail explicitly until implemented so BullMQ never reports a false success.
  throw new Error(
    "Receipt processing is not implemented yet",
  );
};

export const receiptProcessingWorker =
  new Worker<ReceiptProcessingJob>(
    RECEIPT_PROCESSING_QUEUE,
    processReceipt,
    {
      connection: workerRedis,
      concurrency: 5,
    },
  );

receiptProcessingWorker.on("completed", (job) => {
  console.info("Receipt processing job completed", {
    jobId: job.id,
  });
});

receiptProcessingWorker.on("failed", (job, error) => {
  console.error("Receipt processing job failed", {
    jobId: job?.id,
    error: error.message,
  });
});

receiptProcessingWorker.on("error", (error) => {
  console.error("Receipt worker error", {
    error: error.message,
  });
});
