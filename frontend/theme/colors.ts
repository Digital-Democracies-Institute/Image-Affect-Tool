const palette = {
  // Primary
  primary: "#007AFF",
  primaryLight: "#dbeafe",

  // Grays
  black: "#000000",
  white: "#FFFFFF",
  gray100: "#f8f9fa",
  gray200: "#e9ecef",
  gray300: "#dee2e6",
  gray400: "#ced4da",
  gray500: "#adb5bd",
  gray600: "#6c757d",
  gray700: "#495057",
  gray800: "#343a40",
  gray900: "#212529",
};

export const colors = {
  light: {
    background: palette.white,
    foreground: palette.black,
    primary: palette.primary,
    secondary: palette.gray600,
    border: palette.gray300,
    card: palette.gray100,
    text: palette.black,
    link: palette.primary,
    tabIconDefault: palette.gray500,
    tabIconSelected: palette.primary,
  },
  dark: {
    background: palette.black,
    foreground: palette.white,
    primary: palette.primary,
    secondary: palette.gray400,
    border: palette.gray800,
    card: palette.gray900,
    text: palette.white,
    link: palette.primaryLight,
    tabIconDefault: palette.gray500,
    tabIconSelected: palette.primaryLight,
  },
};
