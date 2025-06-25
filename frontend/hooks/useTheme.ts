import { useColorScheme } from "react-native";
import { theme } from "@/theme";

export const useTheme = () => {
  // const colorScheme = useColorScheme() ?? "dark";
  // hardcoded for now!
  const colorScheme = "dark";
  return {
    colors: theme.colors[colorScheme],
    spacing: theme.spacing,
    typography: theme.typography,
  };
};
