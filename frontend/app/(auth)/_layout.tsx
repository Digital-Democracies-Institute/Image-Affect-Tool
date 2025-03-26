import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: "black",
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
