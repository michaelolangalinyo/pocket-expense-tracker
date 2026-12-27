import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import type { Category } from "@/lib/categories";
import { symbolProps } from "@/lib/symbols";

/** A category's symbol on a wash of its own color. */
export function CategoryIcon({ category, size = 40 }: { category: Category; size?: number }) {
  return (
    <View
      accessible={false}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: `${category.color}26`,
      }}
    >
      <SymbolView {...symbolProps(category.sf, { android: category.android })} size={size * 0.5} tintColor={category.color} />
    </View>
  );
}
