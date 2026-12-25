import * as path from "path";
import { processCsvContent } from "./processor";
import {
  LocalStorageProvider,
  S3StorageProvider,
  StorageProvider,
} from "./storage";
import { SQSQueue } from "./queue";

const MAIN_QUEUE_URL = "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/ledger-queue";
const DLQ_URL = "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/ledger-dlq";

async function runPipeline(
  storage: StorageProvider,
  filePath: string,
  queueProducer?: SQSQueue
) {
  console.log(`Starting file read from: ${filePath}`);
  const rawContent = await storage.readFile(filePath);

  const result = processCsvContent(rawContent);

  console.log("\n--- FINANCIAL SUMMARY ---");
  console.table(result.summary);

  console.log(`\nValid transactions (${result.validTransactions.length}):`);
  console.table(result.validTransactions);

  if (queueProducer) {
    console.log("\nSending valid transactions to SQS (ledger-queue)...");
    for (const tx of result.validTransactions) {
      await queueProducer.sendMessage(MAIN_QUEUE_URL, tx);
    }
    console.log(`Sent ${result.validTransactions.length} message(s) to ledger-queue.`);
  }

  if (result.errors.length > 0) {
    console.log(`\nErrors found (${result.errors.length}):`);
    console.table(result.errors);

    if (queueProducer) {
      console.log("Sending invalid rows to DLQ (ledger-dlq)...");
      for (const err of result.errors) {
        await queueProducer.sendMessage(DLQ_URL, err);
      }
      console.log(`Sent ${result.errors.length} message(s) to ledger-dlq.`);
    }
  }
}

async function main() {
  if (process.env.USE_S3 === "true") {
    const awsConfig = {
      endpoint: "http://localhost:4566",
      region: "us-east-1",
      credentials: {
        accessKeyId: "test",
        secretAccessKey: "test",
      },
    };

    const storage = new S3StorageProvider("ledger-bucket", {
      ...awsConfig,
      forcePathStyle: true,
    });
    const queueProducer = new SQSQueue(awsConfig);

    await runPipeline(storage, "transactions.csv", queueProducer);
    return;
  }

  const storage = new LocalStorageProvider();
  const filePath = path.join(__dirname, "../data/transactions.csv");

  await runPipeline(storage, filePath);
}

main().catch(console.error);