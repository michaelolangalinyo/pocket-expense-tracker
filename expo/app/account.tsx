import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { currencyOf } from "@/lib/currency";
import { readable } from "@/lib/layout";
import { isBackendAvailable } from "@/lib/lovable-api";
import { LovableAuthError, signIn, signOut, useLovableSession } from "@/lib/lovable-auth-phone";
import { clearExamples, useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const ISSUER = (process.env.EXPO_PUBLIC_LOVABLE_AUTH_ISSUER ?? "").replace(/\/+$/, "");

function messageFor(error: unknown): string {
  if (!(error instanceof LovableAuthError)) return "Something went wrong. Try again.";
  switch (error.code) {
    case "web_preview":
      return "Your browser blocked the sign-in window. Allow pop-ups, then try again.";
    case "native_module_missing":
      return "This version of the app is older than sign-in. Install the latest version, then try again.";
    case "not_configured":
      return "Sign-in is not set up in this version of the app.";
    case "network":
      return "Could not reach the sign-in service. Check your connection, then try again.";
    default:
      return "Sign-in did not complete. Try again.";
  }
}

function Row({ label, value, onPress, destructive }: { label: string; value?: string; onPress: () => void; destructive?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[52px] flex-row items-center gap-item px-inset active:bg-secondary">
      <Text className={destructive ? "flex-1 text-[17px] text-destructive" : "flex-1 text-[17px]"}>{label}</Text>
      {value ? <Text className="text-[17px] text-muted-foreground">{value}</Text> : null}
      {destructive ? null : <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />}
    </Pressable>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <View className="overflow-hidden rounded-card bg-card">{children}</View>;
}

function Line() {
  return <View className="ml-inset h-hairline bg-border" />;
}

export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const session = useLovableSession();
  const { items, currency } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [accountURL, setAccountURL] = useState<string | null>(null);
  const hasExamples = items.some((e) => e.example);
  const signedIn = session.status === "signedIn";

  useEffect(() => {
    if (!ISSUER || !signedIn) return;
    fetch(`${ISSUER}/.well-known/openid-configuration`)
      .then((response) => response.json())
      .then((discovery: { account_endpoint?: unknown }) =>
        setAccountURL(typeof discovery.account_endpoint === "string" ? discovery.account_endpoint : null),
      )
      .catch(() => setAccountURL(null));
  }, [signedIn]);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(caught);
    } finally {
      setBusy(false);
    }
  }

  const shownError = error ?? session.error;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingHorizontal: 16, paddingTop: 16, paddingBottom: insets.bottom + 32, gap: 32 }}
    >
      {session.status === "loading" ? (
        <View className="h-[120px] rounded-card bg-muted" />
      ) : signedIn ? (
        <View className="gap-item">
          <View className="px-inset">
            <Text className="text-[13px] text-muted-foreground">Signed in as</Text>
            <Text className="text-[22px] font-bold">{session.user.name ?? session.user.email ?? "your account"}</Text>
            <Text className="mt-inline text-[15px] text-muted-foreground">Your expenses are saved to your account.</Text>
          </View>
          <Group>
            {accountURL ? (
              <>
                <Row label="Manage account" onPress={() => void WebBrowser.openBrowserAsync(accountURL)} />
                <Line />
              </>
            ) : null}
            <Row label={busy ? "Signing out…" : "Sign out"} destructive onPress={() => !busy && void run(signOut)} />
          </Group>
        </View>
      ) : (
        <View className="gap-item px-inset">
          <Text className="text-[22px] font-bold">Keep your expenses safe</Text>
          <Text className="text-[15px] text-muted-foreground">
            Right now they are saved on this phone only. Sign in and they move to your account, so they are still there on a new
            phone.
          </Text>
          {isBackendAvailable() ? (
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              // Called straight from the tap, so the sign-in window is allowed to open.
              onPress={() => void run(signIn)}
              className="mt-stack min-h-[50px] items-center justify-center rounded-full bg-primary active:bg-primary/90"
            >
              {busy ? <ActivityIndicator color={c.primaryForeground} /> : <Text className="text-[17px] font-semibold text-primary-foreground">Sign in</Text>}
            </Pressable>
          ) : (
            <Text className="text-[15px] text-muted-foreground">Sign-in is not available in this preview.</Text>
          )}
        </View>
      )}
      {shownError ? <Text className="px-inset text-[15px] text-destructive">{messageFor(shownError)}</Text> : null}

      <Group>
        <Row label="Currency" value={`${currencyOf(currency).name}`} onPress={() => router.push("/currency")} />
        <Line />
        <Row label="Privacy" onPress={() => router.push("/privacy")} />
      </Group>

      {hasExamples ? (
        <View className="flex-row items-center gap-item px-inset">
          <Text className="flex-1 text-[15px] text-muted-foreground">The app starts with example entries.</Text>
          <Button variant="tinted" onPress={clearExamples}>
            Clear examples
          </Button>
        </View>
      ) : null}
    </ScrollView>
  );
}
