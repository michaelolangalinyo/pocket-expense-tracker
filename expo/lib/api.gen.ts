// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface CreateExpenseInput {
  id?: string;
  amountCents: number;
  category: string;
  note: string;
  spentOn: string;
}
export interface CreateExpenseOutput {
  id: string;
  amountCents: number;
  category: string;
  note: string;
  spentOn: string;
  createdAt: string;
}
export function createExpense(input: CreateExpenseInput): Promise<CreateExpenseOutput> {
  return api.post<CreateExpenseOutput>(`/api/public/expenses`, input);
}

export interface DeleteExpenseInput {
  id: string;
}
export interface DeleteExpenseOutput {
  id: string;
}
export function deleteExpense(input: DeleteExpenseInput): Promise<DeleteExpenseOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteExpenseOutput>(`/api/public/expenses/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ImportExpensesInput {
  /**
   * @maxItems 500
   */
  expenses: {
    id: string;
    amountCents: number;
    category: string;
    note: string;
    spentOn: string;
  }[];
}
export interface ImportExpensesOutput {
  imported: number;
}
export function importExpenses(input: ImportExpensesInput): Promise<ImportExpensesOutput> {
  return api.post<ImportExpensesOutput>(`/api/public/expenses/import`, input);
}

export interface ListExpensesOutput {
  expenses: {
    id: string;
    amountCents: number;
    category: string;
    note: string;
    spentOn: string;
    createdAt: string;
  }[];
}
export function listExpenses(): Promise<ListExpensesOutput> {
  return api.get<ListExpensesOutput>(`/api/public/expenses`);
}

export interface UpdateExpenseInput {
  id: string;
  amountCents?: number;
  category?: string;
  note?: string;
  spentOn?: string;
}
export interface UpdateExpenseOutput {
  id: string;
  amountCents: number;
  category: string;
  note: string;
  spentOn: string;
  createdAt: string;
}
export function updateExpense(input: UpdateExpenseInput): Promise<UpdateExpenseOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateExpenseOutput>(`/api/public/expenses/${encodeURIComponent(String(id))}`, rest);
}
