import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";

const sections: [string, string][] = [
  ["What the app keeps", "The expenses you enter: the amount, the category, your note and the date. Nothing else is collected, and there is no tracking or advertising."],
  ["Where it is kept", "Without an account, your expenses stay on this phone. When you sign in, they are saved to your account so you can reach them from another phone. Only you can see them."],
  ["Your account", "Signing in stores the email address or the sign-in provider you chose, so the app knows the expenses are yours."],
  ["Deleting", "You can delete any expense in the app. You can delete your account from Account, then Manage account."],
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 16, paddingBottom: insets.bottom + 32, gap: 32 }}
    >
      {sections.map(([title, body]) => (
        <Text key={title} className="text-[17px] leading-[24px]">
          <Text className="text-[17px] font-semibold">{title}{"\n"}</Text>
          {body}
        </Text>
      ))}
    </ScrollView>
  );
}
