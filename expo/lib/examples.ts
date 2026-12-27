import { currencyOf } from "./currency";
import { dayKey, type Expense } from "./money";

// [days ago, category, note, price in US dollars]
const pattern: [number, string, string, number][] = [
  [0, "eating-out", "Lunch", 9], [0, "transport", "Bus fare", 2.5],
  [1, "groceries", "Supermarket", 46], [2, "fun", "Cinema", 14], [2, "eating-out", "Coffee", 4],
  [3, "transport", "Taxi home", 11], [4, "home", "Electricity", 38], [5, "groceries", "Market", 18],
  [6, "eating-out", "Dinner with Amina", 32], [7, "health", "Pharmacy", 12], [8, "transport", "Fuel", 40],
  [9, "groceries", "Supermarket", 52], [10, "shopping", "Shoes", 60], [11, "eating-out", "Lunch", 8],
  [13, "home", "Internet", 30], [14, "fun", "Football tickets", 25], [15, "groceries", "Market", 21],
  [16, "transport", "Bus pass", 20], [18, "eating-out", "Takeaway", 15], [19, "other", "Birthday gift", 28],
  [20, "groceries", "Supermarket", 49], [22, "home", "Water bill", 16], [23, "eating-out", "Coffee", 4],
  [24, "shopping", "Phone case", 13], [26, "transport", "Taxi", 9], [27, "home", "Rent", 420],
  [28, "groceries", "Supermarket", 44], [30, "eating-out", "Lunch", 10], [31, "fun", "Concert", 35],
  [33, "transport", "Fuel", 42], [34, "home", "Electricity", 41], [35, "groceries", "Market", 19],
  [37, "health", "Dentist", 55], [38, "eating-out", "Dinner out", 29], [40, "shopping", "Jacket", 70],
  [41, "groceries", "Supermarket", 51], [43, "home", "Internet", 30], [44, "transport", "Bus pass", 20],
  [46, "eating-out", "Coffee", 4], [48, "groceries", "Supermarket", 47], [50, "fun", "Cinema", 14],
  [52, "home", "Water bill", 15], [55, "transport", "Taxi", 12], [57, "home", "Rent", 420],
];

/** Weeks of believable entries ending today, priced for the currency, so nothing opens at zero. */
export function exampleExpenses(currency: string, now = new Date()): Expense[] {
  const scale = currencyOf(currency).scale;
  return pattern.map(([ago, category, note, dollars], i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ago);
    const raw = dollars * scale;
    // Round to the sizes prices come in for that currency.
    const step = raw >= 20000 ? 500 : raw >= 2000 ? 50 : raw >= 200 ? 10 : scale >= 10 ? 5 : 0.5;
    const amount = Math.max(step, Math.round(raw / step) * step);
    return {
      id: `example-${i}`,
      amountCents: Math.round(amount * 100),
      category,
      note,
      spentOn: dayKey(day),
      createdAt: new Date(day.getTime() + (12 * 60 - i) * 60000).toISOString(),
      example: true,
    };
  });
}
