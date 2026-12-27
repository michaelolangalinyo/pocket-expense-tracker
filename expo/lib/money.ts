// Pure money and date rules for the expense tracker. No react-native imports: `bun test` runs this file.

export type Expense = {
  id: string;
  /** Hundredths of the currency unit. */
  amountCents: number;
  category: string;
  note: string;
  /** Local calendar day, YYYY-MM-DD. */
  spentOn: string;
  createdAt: string;
  /** A sample entry shown before the person adds their own. */
  example?: boolean;
};

/** Reads an amount the way people type it ("450", "12,50", "1,250.5", "KSh 450"). Null when it is not an amount above zero. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[^\d.,]/g, "");
  if (!/\d/.test(cleaned)) return null;
  const lastDot = cleaned.lastIndexOf(".");
  const lastComma = cleaned.lastIndexOf(",");
  let decimalAt = -1;
  if (lastDot >= 0 && lastComma >= 0) {
    decimalAt = Math.max(lastDot, lastComma);
  } else {
    const at = Math.max(lastDot, lastComma);
    if (at >= 0) {
      const separators = cleaned.split(cleaned[at] as string).length - 1;
      const trailing = cleaned.length - at - 1;
      // "1,250" and "1.250.000" group thousands; "12,5" and "12.50" are decimals.
      const groups = separators > 1 || (trailing === 3 && at > 0);
      decimalAt = groups ? -1 : at;
    }
  }
  const whole = (decimalAt >= 0 ? cleaned.slice(0, decimalAt) : cleaned).replace(/[.,]/g, "");
  const fraction = decimalAt >= 0 ? cleaned.slice(decimalAt + 1).replace(/[.,]/g, "") : "";
  const value = Number(`${whole || "0"}.${fraction || "0"}`);
  if (!Number.isFinite(value)) return null;
  const cents = Math.round(value * 100);
  return cents > 0 && cents <= 100_000_000_000 ? cents : null;
}

/** The amount as typed text for an edit field: "450" or "12.50". */
export function amountToText(cents: number): string {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

export function formatMoney(cents: number, currency: string, options: { whole?: boolean } = {}): string {
  const value = cents / 100;
  try {
    const hideDecimals = options.whole && cents % 100 === 0;
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      ...(hideDecimals ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

const pad = (n: number) => String(n).padStart(2, "0");

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** The month `offset` months away from `month` (YYYY-MM). */
export function shiftMonth(month: string, offset: number): string {
  const [y, m] = month.split("-").map(Number);
  return monthKey(new Date(y ?? 1970, (m ?? 1) - 1 + offset, 1));
}

export function inMonth(expenses: readonly Expense[], month: string): Expense[] {
  return expenses.filter((e) => e.spentOn.startsWith(`${month}-`));
}

export function total(expenses: readonly Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amountCents, 0);
}

/** What was spent in `month` up to and including day-of-month `day`. */
export function totalThroughDay(expenses: readonly Expense[], month: string, day: number): number {
  return total(inMonth(expenses, month).filter((e) => Number(e.spentOn.slice(8, 10)) <= day));
}

/** Category totals for a set of expenses, largest first. */
export function totalsByCategory(expenses: readonly Expense[]): { category: string; cents: number }[] {
  const sums = new Map<string, number>();
  for (const e of expenses) sums.set(e.category, (sums.get(e.category) ?? 0) + e.amountCents);
  return [...sums].map(([category, cents]) => ({ category, cents })).sort((a, b) => b.cents - a.cents);
}

/** Expenses grouped by day, newest day first, newest entry first within a day. */
export function groupByDay(expenses: readonly Expense[]): { day: string; cents: number; data: Expense[] }[] {
  const days = new Map<string, Expense[]>();
  for (const e of expenses) {
    const list = days.get(e.spentOn);
    if (list) list.push(e);
    else days.set(e.spentOn, [e]);
  }
  return [...days]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([day, data]) => ({
      day,
      cents: total(data),
      data: data.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    }));
}
