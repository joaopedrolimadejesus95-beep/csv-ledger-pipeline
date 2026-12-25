import * as path from "path";
import { processCsvContent } from "./processor";
import {
  LocalStorageProvider,
  S3StorageProvider,
  StorageProvider,
} from "./storage";

async function runPipeline(storage: StorageProvider, filePath: string) {
  console.log(`Starting file read from: ${filePath}`);
  const rawContent = await storage.readFile(filePath);

  const result = processCsvContent(rawContent);

  console.log("\n--- FINANCIAL SUMMARY ---");
  console.table(result.summary);

  console.log(`\nValid transactions (${result.validTransactions.length}):`);
  console.table(result.validTransactions);

  if (result.errors.length > 0) {
    console.log(
      `\nErrors found (${result.errors.length}) - Would go to DLQ in AWS:`
    );
    console.table(result.errors);
  }
}

async function main() {
  if (process.env.USE_S3 === "true") {
    const storage = new S3StorageProvider("ledger-bucket", {
      endpoint: "http://localhost:4566",
      region: "us-east-1",
      forcePathStyle: true,
      credentials: {
        accessKeyId: "test",
        secretAccessKey: "test",
      },
    });

    await runPipeline(storage, "transactions.csv");
    return;
  }

  const storage = new LocalStorageProvider();
  const filePath = path.join(__dirname, "../data/transactions.csv");

  await runPipeline(storage, filePath);
}

main().catch(console.error);