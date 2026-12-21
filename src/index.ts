import * as path from "path";
import { processCsvContent } from "./processor";
import { LocalStorageProvider, StorageProvider } from "./storage";

async function runPipeline(storage: StorageProvider, filePath: string) {
  console.log("Starting file read...");
  const rawContent = await storage.readFile(filePath);

  const result = processCsvContent(rawContent);

  console.log("\n--- FINANCIAL SUMMARY ---");
  console.table(result.summary);

  console.log(`\nValid transactions (${result.validTransactions.length}):`);
  console.table(result.validTransactions);

  if (result.errors.length > 0) {
    console.log(`\nErrors found (${result.errors.length}) - Would go to DLQ in AWS:`);
    console.table(result.errors);
  }
}

async function main() {
  const storage = new LocalStorageProvider();
  const filePath = path.join(__dirname, "../data/transacoes.csv");

  await runPipeline(storage, filePath);
}

main().catch(console.error);