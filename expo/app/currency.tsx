import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { currencies } from "@/lib/currency";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { setCurrency, useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function CurrencyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { currency } = useStore();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = currencies.filter((item) => !q || item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        data={shown}
        keyExtractor={(item) => item.code}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 32 }}
        ListHeaderComponent={
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="Search currencies"
            accessibilityLabel="Search currencies"
            autoCorrect={false}
            className="mb-stack text-[17px]"
          />
        }
        ListEmptyComponent={<Text className="pt-group text-[15px] text-muted-foreground">No currency matches “{query.trim()}”.</Text>}
        renderItem={({ item, index }) => {
          const selected = item.code === currency;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                tick();
                setCurrency(item.code);
                router.back();
              }}
              className="-mx-stack min-h-[52px] flex-row items-center gap-item rounded-control px-stack active:bg-secondary"
            >
              <View className="min-h-[52px] flex-1 flex-row items-center gap-item" style={{ borderTopWidth: index === 0 ? 0 : 0.5, borderColor: c.border }}>
                <Text className={selected ? "flex-1 text-[17px] font-semibold" : "flex-1 text-[17px]"}>{item.name}</Text>
                <Text className="text-[15px] text-muted-foreground">{item.code}</Text>
                <View style={{ width: 20 }}>
                  {selected ? <SymbolView {...symbolProps("checkmark")} size={18} tintColor={c.primary} /> : null}
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </KeyboardAvoidingView>
  );
}
