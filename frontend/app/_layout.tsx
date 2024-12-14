import { SplashScreen, Stack } from "expo-router";
import { useFonts } from "expo-font";
import { useEffect } from "react";
import { Provider } from "react-redux";
import { store, persistor } from "@/features/authentication/store";
import { PersistGate } from 'redux-persist/integration/react'
import { LogBox } from 'react-native';

SplashScreen.preventAutoHideAsync();
LogBox.ignoreAllLogs();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    RobotoBold: require("../assets/fonts/Roboto-Bold.ttf"),
    Roboto: require("../assets/fonts/Roboto-Regular.ttf"),
    RobotoMono: require("../assets/fonts/RobotoMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return error;
  }

  return (
    <RootLayoutNav />
  );
}

function RootLayoutNav() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <App />
      </PersistGate>      
    </Provider>
  );
}

function App() {
  return (
    <Stack
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: "black" },
    }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)"  />
    </Stack>
  );
}