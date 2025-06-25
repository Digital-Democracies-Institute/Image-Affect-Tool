import { Stack } from "expo-router";
import { useTheme } from "@/hooks/useTheme";

export default function SettingsStackLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerTitleStyle: {
          color: colors.text,
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Settings" }} />
      <Stack.Screen name="account/index" options={{ title: "Account" }} />
      <Stack.Screen name="color/index" options={{ title: "Affect Colors" }} />
      <Stack.Screen name="info/index" options={{ title: "Project Info" }} />
      <Stack.Screen name="visual/index" options={{ title: "Visualizations" }} />
      <Stack.Screen name="marbling/index" options={{ title: "Marbling" }} />
    </Stack>
  );
}
