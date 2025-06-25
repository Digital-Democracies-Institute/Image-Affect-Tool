import { Stack } from "expo-router";
import { useTheme } from "@/hooks/useTheme";

export default function AuthLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colors.background,
          paddingHorizontal: 10,
          paddingBottom: "15%",
        },
      }}
    >
      <Stack.Screen name="intro/index" />
      <Stack.Screen name="signin/index" />
      <Stack.Screen name="signup/index" />
      <Stack.Screen name="forgot/index" />
      <Stack.Screen name="pending/index" />
    </Stack>
  );
}
