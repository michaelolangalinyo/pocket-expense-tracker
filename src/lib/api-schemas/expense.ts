import { z } from "zod/v4";

export const Expense = z.object({
  id: z.uuid(),
  amountCents: z.number().int().positive(),
  category: z.string(),
  note: z.string(),
  spentOn: z.iso.date(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const ExpenseFields = {
  amountCents: z.number().int().positive().max(100_000_000_000),
  category: z.string().trim().min(1).max(40),
  note: z.string().trim().max(200),
  spentOn: z.iso.date(),
};

export const NewExpense = z.object({ id: z.uuid().optional(), ...ExpenseFields });

export const EXPENSE_COLUMNS = "id, amount_cents, category, note, spent_on, created_at";

export type ExpenseRow = {
  id: string;
  amount_cents: number;
  category: string;
  note: string;
  spent_on: string;
  created_at: string;
};

export function toExpense(row: ExpenseRow) {
  return {
    id: row.id,
    amountCents: Number(row.amount_cents),
    category: row.category,
    note: row.note,
    spentOn: row.spent_on,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export function toRow(input: { id?: string | undefined; amountCents: number; category: string; note: string; spentOn: string }) {
  return {
    ...(input.id ? { id: input.id } : {}),
    amount_cents: input.amountCents,
    category: input.category,
    note: input.note,
    spent_on: input.spentOn,
  };
}
