import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryIcon } from "@/components/category-icon";
import { DateField } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { categories } from "@/lib/categories";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { amountToText, dayKey, formatMoney, parseAmount, parseDay } from "@/lib/money";
import { addExpense, editExpense, removeExpense, useStore } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

const NOT_SAVED = "That could not be saved. Check your connection and try again.";

export default function EntryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const params = useLocalSearchParams<{ id?: string; day?: string }>();
  const { items, currency } = useStore();
  const [editing] = useState(() => items.find((e) => e.id === params.id));
  // A new expense starts from the category used last.
  const [category, setCategory] = useState(
    () => editing?.category ?? [...items].filter((e) => !e.example).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0]?.category ?? "groceries",
  );
  const [amount, setAmount] = useState(editing ? amountToText(editing.amountCents) : "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [date, setDate] = useState(() => parseDay(editing?.spentOn ?? params.day ?? dayKey(new Date())));
  const [refused, setRefused] = useState(false);

  function save() {
    const cents = parseAmount(amount);
    if (cents === null) {
      setRefused(true);
      return;
    }
    const input = { amountCents: cents, category, note: note.trim(), spentOn: dayKey(date) };
    success();
    router.back();
    if (editing) {
      editExpense(editing.id, input).catch(() => toast.show({ message: NOT_SAVED }));
      return;
    }
    addExpense(input).then(
      (added) =>
        toast.show({
          message: `Added ${formatMoney(cents, currency, { whole: true })}`,
          symbol: "checkmark.circle.fill",
          action: { label: "Undo", onPress: () => void removeExpense(added.id).catch(() => {}) },
        }),
      () => toast.show({ message: NOT_SAVED }),
    );
  }

  function remove() {
    if (!editing) return;
    const { id, createdAt, example: _example, ...fields } = editing;
    router.back();
    removeExpense(id).then(
      () =>
        toast.show({
          message: "Expense deleted",
          action: { label: "Undo", onPress: () => void addExpense(fields, { id, createdAt }).catch(() => {}) },
        }),
      () => toast.show({ message: "That could not be deleted. Check your connection and try again." }),
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ title: editing ? "Edit expense" : "New expense" }} />
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        {...keyboardScrollProps}
        contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 20, paddingBottom: insets.bottom + 32 }}
      >
        <Text className="text-[15px] text-muted-foreground">Amount in {currency}</Text>
        <TextInput
          value={amount}
          onChangeText={(text) => {
            setAmount(text);
            setRefused(false);
          }}
          autoFocus={!editing}
          keyboardType="decimal-pad"
          returnKeyType="done"
          onSubmitEditing={save}
          placeholder="0"
          placeholderTextColor={c.mutedForeground}
          accessibilityLabel={`Amount in ${currency}`}
          selectionColor={c.primary}
          className="min-h-[72px] text-foreground"
          style={{ fontSize: 52, fontWeight: "800", fontVariant: ["tabular-nums"], paddingVertical: 0 }}
        />
        {refused ? <Text className="text-[15px] text-destructive">Enter an amount above zero, like 450 or 12.50.</Text> : null}

        <View className="mt-group flex-row flex-wrap gap-stack">
          {categories.map((item) => {
            const selected = item.id === category;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={item.label}
                onPress={() => {
                  tick();
                  setCategory(item.id);
                }}
                className={`min-h-[48px] flex-row items-center gap-stack rounded-full py-inline pl-inline pr-inset active:opacity-70 ${
                  selected ? "bg-primary" : "bg-card"
                }`}
                style={{ borderWidth: 1, borderColor: selected ? c.primary : c.border }}
              >
                <View style={{ borderRadius: 20, backgroundColor: selected ? c.background : undefined }}>
                  <CategoryIcon category={item} />
                </View>
                <Text className={selected ? "text-[15px] font-semibold text-primary-foreground" : "text-[15px]"}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-group gap-item">
          <Input
            value={note}
            onChangeText={setNote}
            placeholder="What was it for? (optional)"
            accessibilityLabel="What was it for"
            maxLength={200}
            returnKeyType="done"
            className="bg-card text-[17px]"
            style={{ borderWidth: 1, borderColor: c.border }}
          />
          <View className="min-h-[48px] justify-center rounded-control bg-card px-inset py-stack" style={{ borderWidth: 1, borderColor: c.border }}>
            <DateField label="Date" value={date} onChange={setDate} />
          </View>
        </View>

        <View className="mt-group gap-stack">
          <Button onPress={save} className="min-h-[50px] rounded-full">
            {editing ? "Save changes" : "Add expense"}
          </Button>
          {editing ? (
            <Pressable accessibilityRole="button" onPress={remove} className="min-h-[48px] items-center justify-center rounded-full active:bg-secondary">
              <Text className="text-[17px] text-destructive">Delete expense</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
