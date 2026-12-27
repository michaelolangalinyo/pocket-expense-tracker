import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { EXPENSE_COLUMNS, Expense, type ExpenseRow, NewExpense, toExpense, toRow } from "@/lib/api-schemas/expense";

const PAGE = 1000;
const MAX_PAGES = 20;

export const Route = createFileRoute("/api/public/expenses")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listExpenses",
        output: z.object({ expenses: z.array(Expense) }),
        handler: async ({ supabase }) => {
          const rows: ExpenseRow[] = [];
          for (let page = 0; page < MAX_PAGES; page++) {
            const { data, error } = await supabase
              .from("expenses")
              .select(EXPENSE_COLUMNS)
              .order("spent_on", { ascending: false })
              .order("created_at", { ascending: false })
              .order("id", { ascending: true })
              .range(rows.length, rows.length + PAGE - 1);
            if (error) throw error;
            rows.push(...(data as ExpenseRow[]));
            if (data.length === 0) break;
          }
          return { expenses: rows.map(toExpense) };
        },
      }),
      apiPost({
        name: "createExpense",
        input: NewExpense,
        output: Expense,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("expenses")
            .insert(toRow(input))
            .select(EXPENSE_COLUMNS)
            .single();
          if (error) throw error;
          return toExpense(data as ExpenseRow);
        },
      }),
    ),
  },
});
