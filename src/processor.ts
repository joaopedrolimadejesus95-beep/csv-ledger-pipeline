import { Transaction, TransactionalSchema } from "./schema";

export interface ProcessResult {
  validTransactions: Transaction[];
  errors: { line: number; raw: string; reason: string }[];
  summary: {
    totalCredits: number;
    totalDebits: number;
    netBalance: number;
  };
}

export function processCsvContent(csvContent: string): ProcessResult {
  const lines = csvContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const dataLines = lines.slice(1); // Skip header row

  const validTransactions: Transaction[] = [];
  const errors: { line: number; raw: string; reason: string }[] = [];

  let totalCredits = 0;
  let totalDebits = 0;

  dataLines.forEach((rawLine, index) => {
    const lineNumber = index + 2;
    const [id, description, value, type] = rawLine.split(",");

    const validation = TransactionalSchema.safeParse({
      id,
      description,
      value,
      type,
    });

    if (!validation.success) {
      const errorMessages = validation.error.issues
        .map((issue) => issue.message)
        .join("; ");

      errors.push({
        line: lineNumber,
        raw: rawLine,
        reason: errorMessages,
      });
      return;
    }

    const tx = validation.data;
    validTransactions.push(tx);

    if (tx.type === "CREDIT") {
      totalCredits += tx.value;
    } else {
      totalDebits += tx.value;
    }
  });

  return {
    validTransactions,
    errors,
    summary: {
      totalCredits,
      totalDebits,
      netBalance: Number((totalCredits - totalDebits).toFixed(2)),
    },
  };
}