import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { NewExpense, toRow } from "@/lib/api-schemas/expense";

// Moves the expenses a person logged before signing in into their account. Safe to repeat: ids already saved are skipped.
export const Route = createFileRoute("/api/public/expenses/import")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "importExpenses",
        input: z.object({ expenses: z.array(NewExpense.extend({ id: z.uuid() })).max(500) }),
        output: z.object({ imported: z.number().int() }),
        handler: async ({ input, supabase }) => {
          if (input.expenses.length === 0) return { imported: 0 };
          const { error } = await supabase
            .from("expenses")
            .upsert(input.expenses.map(toRow), { onConflict: "id", ignoreDuplicates: true });
          if (error) throw error;
          return { imported: input.expenses.length };
        },
      }),
    ),
  },
});
