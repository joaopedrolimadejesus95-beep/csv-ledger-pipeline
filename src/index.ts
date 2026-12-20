import * as fs from "fs/promises";
import * as path from "path";
import { processCsvContent } from "./processor";

async function main() {
  const filePath = path.join(__dirname, "../data/transacoes.csv");

  console.log("Starting file read...");
  const rawContent = await fs.readFile(filePath, "utf-8");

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

main().catch(console.error);