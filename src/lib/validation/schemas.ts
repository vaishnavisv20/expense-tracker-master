import { z } from "zod";

export const expenseSchema = z.object({
  amount: z.number().positive("Amount must be positive").max(1000000, "Amount is too large"),
  description: z.string().min(1, "Description is required").max(500, "Description is too long"),
  categoryId: z.string().cuid("Invalid category ID"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (use YYYY-MM-DD)"),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color format (use hex like #FF0000)"),
});

export type ExpenseInput = z.infer<typeof expenseSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
