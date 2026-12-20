import { z } from "zod"; // Import the Zod library for schema validation

export const TransactionalSchema = z.object({
  id: z.string().min(1, "ID is required"), // ID is a required string
  description: z
    .string()
    .min(2, "Description is required")
    .max(255, "Description must be at most 255 characters"),
  value: z.coerce.number().positive("The value must be a positive number"),
  type: z.enum(["CREDIT", "DEBIT"], {
    errorMap: () => ({ message: "Invalid type. Must be CREDIT or DEBIT." }),
  }),
});

export type Transaction = z.infer<typeof TransactionalSchema>; // Infer the TypeScript type from the Zod schema