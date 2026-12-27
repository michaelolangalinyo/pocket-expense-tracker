import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type Category = {
  id: string;
  label: string;
  sf: SFSymbol;
  android: AndroidSymbol;
  /** One lightness and chroma across the set, so no category shouts. */
  color: string;
};

export const categories: Category[] = [
  { id: "groceries", label: "Groceries", sf: "cart.fill", android: "shopping_cart", color: "#3f9a68" },
  { id: "eating-out", label: "Eating out", sf: "fork.knife", android: "restaurant", color: "#c77f3c" },
  { id: "transport", label: "Transport", sf: "tram.fill", android: "directions_bus", color: "#4a8ec6" },
  { id: "home", label: "Home & bills", sf: "house.fill", android: "home", color: "#8a7bc9" },
  { id: "shopping", label: "Shopping", sf: "bag.fill", android: "shopping_bag", color: "#c86d97" },
  { id: "health", label: "Health", sf: "cross.case.fill", android: "medical_services", color: "#3a9d9c" },
  { id: "fun", label: "Fun", sf: "ticket.fill", android: "local_activity", color: "#a8903a" },
  { id: "other", label: "Other", sf: "ellipsis", android: "more_horiz", color: "#868c89" },
];

const other = categories[categories.length - 1] as Category;

/** A category this build does not know (saved by a newer one) reads as Other. */
export function categoryOf(id: string): Category {
  return categories.find((c) => c.id === id) ?? other;
}
