import { useMemo } from "react";
import { StyleSheet } from "react-native";
import { useTheme } from "@/hooks/useTheme";

type Theme = ReturnType<typeof useTheme>;

type StyleCreator<T> = (theme: Theme) => T;

export function createStyles<
  T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>,
>(styleCreator: StyleCreator<T>) {
  return function useStyles() {
    const theme = useTheme();
    const styles = useMemo(
      () => StyleSheet.create(styleCreator(theme)),
      [theme],
    );
    return styles;
  };
}
