import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import { EXPENSE_COLUMNS, Expense, ExpenseFields, type ExpenseRow, toExpense } from "@/lib/api-schemas/expense";

export const Route = createFileRoute("/api/public/expenses/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateExpense",
        input: z.object({
          id: z.uuid(),
          amountCents: ExpenseFields.amountCents.optional(),
          category: ExpenseFields.category.optional(),
          note: ExpenseFields.note.optional(),
          spentOn: ExpenseFields.spentOn.optional(),
        }),
        output: Expense,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("expenses")
            .update(
              withoutUndefined({
                amount_cents: input.amountCents,
                category: input.category,
                note: input.note,
                spent_on: input.spentOn,
                updated_at: new Date().toISOString(),
              }),
            )
            .eq("id", input.id)
            .select(EXPENSE_COLUMNS)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Expense not found");
          return toExpense(data as ExpenseRow);
        },
      }),
      apiDelete({
        name: "deleteExpense",
        input: z.object({ id: z.uuid() }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("expenses").delete().eq("id", input.id);
          if (error) throw error;
          return { id: input.id };
        },
      }),
    ),
  },
});
