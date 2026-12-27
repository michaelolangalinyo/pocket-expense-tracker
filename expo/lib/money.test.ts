import { expect, test } from "bun:test";

import { amountToText, type Expense, groupByDay, parseAmount, shiftMonth, total, totalThroughDay, totalsByCategory, inMonth } from "./money";

const e = (amountCents: number, category: string, spentOn: string, createdAt = "2026-01-01T00:00:00Z"): Expense => ({
  id: `${spentOn}-${amountCents}`,
  amountCents,
  category,
  note: "",
  spentOn,
  createdAt,
});

test("amounts are read the way people type them", () => {
  expect(parseAmount("450")).toBe(45000);
  expect(parseAmount("12.50")).toBe(1250);
  expect(parseAmount("12,5")).toBe(1250);
  expect(parseAmount("1,250")).toBe(125000);
  expect(parseAmount("1,250.75")).toBe(125075);
  expect(parseAmount("1.250,75")).toBe(125075);
  expect(parseAmount("KSh 450 ")).toBe(45000);
});

test("an empty, zero or wordy amount is refused", () => {
  expect(parseAmount("")).toBeNull();
  expect(parseAmount("0")).toBeNull();
  expect(parseAmount("lunch")).toBeNull();
});

test("an amount goes back into the field as it was typed", () => {
  expect(amountToText(45000)).toBe("450");
  expect(amountToText(1250)).toBe("12.50");
});

test("a month's total counts only that month", () => {
  const all = [e(1000, "food", "2026-12-03"), e(250, "food", "2026-12-20"), e(9999, "food", "2026-11-30")];
  expect(total(inMonth(all, "2026-12"))).toBe(1250);
});

test("spending by this day last month stops at that day", () => {
  const all = [e(1000, "food", "2026-11-03"), e(500, "food", "2026-11-15"), e(700, "food", "2026-11-16")];
  expect(totalThroughDay(all, "2026-11", 15)).toBe(1500);
});

test("categories are summed and listed largest first", () => {
  const all = [e(100, "food", "2026-12-01"), e(900, "home", "2026-12-01"), e(300, "food", "2026-12-02")];
  expect(totalsByCategory(all)).toEqual([
    { category: "home", cents: 900 },
    { category: "food", cents: 400 },
  ]);
});

test("days are listed newest first with their own totals", () => {
  const all = [e(100, "food", "2026-12-01"), e(200, "food", "2026-12-05"), e(300, "home", "2026-12-05")];
  const days = groupByDay(all);
  expect(days.map((d) => [d.day, d.cents])).toEqual([
    ["2026-12-05", 500],
    ["2026-12-01", 100],
  ]);
});

test("stepping back from January lands in December of the year before", () => {
  expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  expect(shiftMonth("2026-12", 1)).toBe("2027-01");
});
