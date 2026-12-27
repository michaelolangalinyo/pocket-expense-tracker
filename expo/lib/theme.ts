import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// The app's idea: the month as one strip of till tape, cut into what it went on. Paper, ink and banknote green.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f7f7f7",
    foreground: "#111614",
    card: "#ffffff",
    cardForeground: "#111614",
    primary: "#0a6b4d",
    primaryForeground: "#ffffff",
    secondary: "#e9eae9",
    secondaryForeground: "#111614",
    muted: "#e9eae9",
    mutedForeground: "#59615d",
    destructive: "#c4201c",
    destructiveForeground: "#ffffff",
    border: "#e2e3e2",
    input: "#e9eae9",
  },
  dark: {
    background: "#0c1512",
    foreground: "#f1f5f3",
    card: "#15201c",
    cardForeground: "#f1f5f3",
    primary: "#5fd6a8",
    primaryForeground: "#05231a",
    secondary: "#1f2c27",
    secondaryForeground: "#f1f5f3",
    muted: "#1f2c27",
    mutedForeground: "#9aa8a2",
    destructive: "#ff6b61",
    destructiveForeground: "#2a0502",
    border: "#2a3832",
    input: "#1f2c27",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
