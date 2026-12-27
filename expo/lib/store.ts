import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { createExpense, deleteExpense, importExpenses, listExpenses, updateExpense } from "./api.gen";
import { regionCurrency } from "./currency";
import { exampleExpenses } from "./examples";
import type { Expense } from "./money";

// The expenses shown everywhere. Signed out, they live on this phone; signed in, in the person's account,
// with the last list kept on the phone so the first frame is never empty.

type State = {
  ready: boolean;
  items: Expense[];
  currency: string;
  userId: string | null;
  /** Loading the account's list for the first time on this phone. */
  loading: boolean;
  /** The account's list could not be loaded or the phone's entries could not be moved into it. */
  syncFailed: boolean;
};

const LOCAL = "expenses.local.v1";
const CURRENCY = "currency.v1";
const cacheKey = (userId: string) => `expenses.cache.v1.${userId}`;

let state: State = { ready: false, items: [], currency: regionCurrency(), userId: null, loading: false, syncFailed: false };
const listeners = new Set<() => void>();
let local: Expense[] = [];
let started: Promise<void> | null = null;
let run = 0;

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  for (const notify of listeners) notify();
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

async function readList(key: string): Promise<Expense[] | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return Array.isArray(parsed) ? (parsed as Expense[]) : null;
  } catch {
    return null;
  }
}

function save() {
  const key = state.userId ? cacheKey(state.userId) : LOCAL;
  if (!state.userId) local = state.items;
  void AsyncStorage.setItem(key, JSON.stringify(state.items)).catch(() => {});
}

function start(): Promise<void> {
  started ??= (async () => {
    const savedCurrency = await AsyncStorage.getItem(CURRENCY).catch(() => null);
    const currency = savedCurrency ?? state.currency;
    const saved = await readList(LOCAL);
    local = saved ?? exampleExpenses(currency);
    if (!saved) void AsyncStorage.setItem(LOCAL, JSON.stringify(local)).catch(() => {});
    if (!state.userId) set({ ready: true, currency, items: local });
    else set({ currency });
  })();
  return started;
}

async function sync(userId: string, mine: number) {
  set({ loading: state.items.length === 0, syncFailed: false });
  try {
    const waiting = local.filter((e) => !e.example);
    if (waiting.length > 0) {
      for (let i = 0; i < waiting.length; i += 500) {
        await importExpenses({
          expenses: waiting.slice(i, i + 500).map(({ id, amountCents, category, note, spentOn }) => ({ id, amountCents, category, note, spentOn })),
        });
      }
    }
    const { expenses } = await listExpenses();
    if (mine !== run) return;
    // Once the account holds them, the phone's own copy and the examples are done with.
    local = [];
    void AsyncStorage.setItem(LOCAL, "[]").catch(() => {});
    set({ items: expenses, loading: false, ready: true });
    void AsyncStorage.setItem(cacheKey(userId), JSON.stringify(expenses)).catch(() => {});
  } catch {
    if (mine === run) set({ loading: false, syncFailed: true, ready: true });
  }
}

/** Called when the signed-in person changes: their account's list replaces the phone's, or the other way round. */
export async function setUser(userId: string | null) {
  await start();
  if (userId === state.userId) return;
  const mine = ++run;
  const previous = state.userId;
  if (!userId) {
    if (previous) void AsyncStorage.removeItem(cacheKey(previous)).catch(() => {});
    set({ userId: null, items: local, loading: false, syncFailed: false, ready: true });
    return;
  }
  const cached = await readList(cacheKey(userId));
  if (mine !== run) return;
  // The phone's entries stay in view while they move into the account.
  set({ userId, items: cached ?? local.filter((e) => !e.example) });
  await sync(userId, mine);
}

export function retrySync() {
  if (state.userId) void sync(state.userId, ++run);
}

export function refresh(): Promise<void> {
  return state.userId ? sync(state.userId, ++run) : Promise.resolve();
}

function uuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export type ExpenseInput = Pick<Expense, "amountCents" | "category" | "note" | "spentOn">;

/** Each change shows at once. When the account cannot be reached it is taken back and the promise rejects. */
export async function addExpense(input: ExpenseInput, keep?: Pick<Expense, "id" | "createdAt">): Promise<Expense> {
  const expense: Expense = { id: keep?.id ?? uuid(), createdAt: keep?.createdAt ?? new Date().toISOString(), ...input };
  set({ items: [expense, ...state.items] });
  save();
  if (state.userId) {
    try {
      await createExpense({ id: expense.id, ...input });
    } catch (error) {
      set({ items: state.items.filter((e) => e.id !== expense.id) });
      save();
      throw error;
    }
  }
  return expense;
}

export async function editExpense(id: string, input: ExpenseInput): Promise<void> {
  const before = state.items.find((e) => e.id === id);
  if (!before) return;
  const { example: _example, ...kept } = before;
  set({ items: state.items.map((e) => (e.id === id ? { ...kept, ...input } : e)) });
  save();
  if (state.userId) {
    try {
      await updateExpense({ id, ...input });
    } catch (error) {
      set({ items: state.items.map((e) => (e.id === id ? before : e)) });
      save();
      throw error;
    }
  }
}

export async function removeExpense(id: string): Promise<void> {
  const before = state.items.find((e) => e.id === id);
  if (!before) return;
  set({ items: state.items.filter((e) => e.id !== id) });
  save();
  if (state.userId && !before.example) {
    try {
      await deleteExpense({ id });
    } catch (error) {
      set({ items: [before, ...state.items] });
      save();
      throw error;
    }
  }
}

export function clearExamples() {
  set({ items: state.items.filter((e) => !e.example) });
  save();
}

export function setCurrency(code: string) {
  // Example entries are priced for the currency, so they are re-priced with it.
  const items = state.items.some((e) => e.example)
    ? [...state.items.filter((e) => !e.example), ...exampleExpenses(code)]
    : state.items;
  set({ currency: code, items });
  save();
  void AsyncStorage.setItem(CURRENCY, code).catch(() => {});
}

export function useStore(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

void start();
