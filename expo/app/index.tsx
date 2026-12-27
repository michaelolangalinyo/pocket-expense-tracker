import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryIcon } from "@/components/category-icon";
import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { GlassButton } from "@/components/ui/GlassButton";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { Text } from "@/components/ui/Text";
import { useToastClearance } from "@/components/ui/Toast";
import { categoryOf } from "@/lib/categories";
import { readable } from "@/lib/layout";
import {
  dayKey,
  type Expense,
  formatMoney,
  groupByDay,
  inMonth,
  monthKey,
  parseDay,
  shiftMonth,
  total,
  totalThroughDay,
  totalsByCategory,
} from "@/lib/money";
import { clearExamples, refresh, retrySync, useStore } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

const ACTION_HEIGHT = 50;

function monthName(month: string, withYear: boolean): string {
  return parseDay(`${month}-01`).toLocaleDateString(undefined, withYear ? { month: "long", year: "numeric" } : { month: "long" });
}

function dayName(day: string, today: Date): string {
  if (day === dayKey(today)) return "Today";
  if (day === dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1))) return "Yesterday";
  return parseDay(day).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" });
}

export default function MonthScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { ready, items, currency, loading, syncFailed, userId } = useStore();
  const today = new Date();
  const thisMonth = monthKey(today);
  const [month, setMonth] = useState(thisMonth);
  const [refreshing, setRefreshing] = useState(false);
  const isCurrent = month === thisMonth;

  const monthItems = useMemo(() => inMonth(items, month), [items, month]);
  const spent = total(monthItems);
  const byCategory = useMemo(() => totalsByCategory(monthItems), [monthItems]);
  const days = useMemo(() => groupByDay(monthItems), [monthItems]);
  const hasExamples = items.some((e) => e.example);

  const previous = shiftMonth(month, -1);
  const before = isCurrent ? totalThroughDay(items, previous, today.getDate()) : total(inMonth(items, previous));
  const difference = spent - before;
  const comparison =
    before === 0
      ? null
      : difference === 0
        ? `The same as ${isCurrent ? "by this day in " : ""}${monthName(previous, false)}`
        : `${formatMoney(Math.abs(difference), currency, { whole: true })} ${difference < 0 ? "less" : "more"} than ${
            isCurrent ? "by this day in " : ""
          }${monthName(previous, false)}`;

  const figure = formatMoney(spent, currency, { whole: true });
  const figureSize = figure.length > 14 ? 34 : figure.length > 11 ? 42 : 52;
  const bottomSpace = insets.bottom + ACTION_HEIGHT + 48;
  useToastClearance(ACTION_HEIGHT + 16);

  const title = monthName(month, month.slice(0, 4) !== thisMonth.slice(0, 4));

  const header = (
    <View className="pb-stack">
      <Text className="text-[15px] text-muted-foreground">{isCurrent ? "Spent so far" : "Spent"}</Text>
      {ready && !loading ? (
        <RollingNumber
          value={spent}
          format={(v) => formatMoney(v, currency, { whole: true })}
          size={figureSize}
          weight="heavy"
          color={c.foreground}
          accessibilityLabel={`${figure} spent in ${title}`}
        />
      ) : (
        <View className="my-stack h-[52px] w-[220px] rounded-control bg-muted" />
      )}
      {comparison ? (
        <Text className={difference < 0 ? "text-[15px] font-medium text-primary" : "text-[15px] text-muted-foreground"}>
          {comparison}
        </Text>
      ) : null}

      {spent > 0 ? (
        <>
          <View
            accessible
            accessibilityLabel={`Where it went: ${byCategory
              .map((b) => `${categoryOf(b.category).label} ${Math.round((b.cents / spent) * 100)} percent`)
              .join(", ")}`}
            className="mt-group h-[18px] flex-row gap-[3px] overflow-hidden rounded-full"
          >
            {byCategory.map((b) => (
              <View key={b.category} style={{ flexGrow: b.cents, flexBasis: 0, minWidth: 4, backgroundColor: categoryOf(b.category).color }} />
            ))}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="-mx-margin mt-item"
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {byCategory.map((b) => {
              const category = categoryOf(b.category);
              return (
                <View key={b.category} className="w-[132px] rounded-control bg-card p-item" style={{ borderWidth: 1, borderColor: c.border }}>
                  <View className="flex-row items-center gap-stack">
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: category.color }} />
                    <Text numberOfLines={1} className="flex-1 text-[13px] text-muted-foreground">
                      {category.label}
                    </Text>
                  </View>
                  <Text numberOfLines={1} className="mt-inline text-[17px] font-semibold" style={{ fontVariant: ["tabular-nums"] }}>
                    {formatMoney(b.cents, currency, { whole: true })}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </>
      ) : null}

      {syncFailed ? (
        <View className="mt-group flex-row items-center gap-item rounded-control bg-secondary p-item">
          <Text className="flex-1 text-[15px]">Your saved expenses could not be loaded.</Text>
          <Button variant="tinted" onPress={retrySync}>
            Retry
          </Button>
        </View>
      ) : null}
      {hasExamples ? (
        <View className="mt-group flex-row items-center gap-item">
          <Text className="flex-1 text-[15px] text-muted-foreground">These are example entries.</Text>
          <Button variant="tinted" onPress={clearExamples}>
            Clear examples
          </Button>
        </View>
      ) : null}
    </View>
  );

  const empty = loading ? (
    <View className="gap-item pt-group">
      {[0, 1, 2, 3].map((i) => (
        <View key={i} className="h-[56px] rounded-control bg-muted" />
      ))}
    </View>
  ) : (
    <View className="items-start gap-stack pt-group">
      <Text className="text-[17px] font-semibold">Nothing spent in {monthName(month, false)} yet</Text>
      <Text className="text-[15px] text-muted-foreground">Each expense you add shows up here, day by day.</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title }} />
      <HeaderActions
        actions={[
          { icon: "chevron.left", label: "Earlier month", onPress: () => setMonth(previous) },
          ...(isCurrent ? [] : [{ icon: "chevron.right" as const, label: "Later month", onPress: () => setMonth(shiftMonth(month, 1)) }]),
          { icon: "person.circle", label: "Account", onPress: () => router.push("/account") },
        ]}
      />
      <SectionList<Expense, { day: string; cents: number; data: Expense[] }>
        sections={ready ? days : []}
        keyExtractor={(item) => item.id}
        contentInsetAdjustmentBehavior="automatic"
        stickySectionHeadersEnabled={false}
        refreshControl={
          userId ? (
            <RefreshControl
              refreshing={refreshing}
              tintColor={c.mutedForeground}
              onRefresh={() => {
                setRefreshing(true);
                void refresh().finally(() => setRefreshing(false));
              }}
            />
          ) : undefined
        }
        contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 8, paddingBottom: bottomSpace }}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        renderSectionHeader={({ section }) => (
          <View className="flex-row items-baseline pb-stack pt-group">
            <Text className="flex-1 text-[13px] font-semibold uppercase text-muted-foreground" style={{ letterSpacing: 0.6 }}>
              {dayName(section.day, today)}
            </Text>
            <Text className="text-[13px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {formatMoney(section.cents, currency, { whole: true })}
            </Text>
          </View>
        )}
        renderItem={({ item, index }) => {
          const category = categoryOf(item.category);
          const name = item.note || category.label;
          const amount = formatMoney(item.amountCents, currency, { whole: true });
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${name}, ${amount}. Edit`}
              onPress={() => router.push({ pathname: "/entry", params: { id: item.id } })}
              className="-mx-stack min-h-[60px] flex-row items-center gap-item rounded-control px-stack active:bg-secondary"
            >
              <CategoryIcon category={category} />
              <View
                className="min-h-[60px] flex-1 flex-row items-center gap-item"
                style={{ borderTopWidth: index === 0 ? 0 : 0.5, borderColor: c.border }}
              >
                <Text numberOfLines={1} className="flex-1 text-[17px]">
                  {name}
                </Text>
                <Text className="text-[17px] font-medium" style={{ fontVariant: ["tabular-nums"] }}>
                  {amount}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[`${c.background}00`, c.background]}
        locations={[0, 0.55]}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: insets.bottom + ACTION_HEIGHT + 56 }}
      />
      <View
        pointerEvents="box-none"
        style={{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + 12, paddingHorizontal: 20, alignItems: "center" }}
      >
        <View style={{ width: "100%", maxWidth: 420 }}>
          <GlassButton
            label="Add expense"
            systemImage="plus"
            prominent
            fullWidth
            onPress={() => router.push({ pathname: "/entry", params: { day: isCurrent ? dayKey(today) : `${month}-01` } })}
          />
        </View>
      </View>
    </View>
  );
}
