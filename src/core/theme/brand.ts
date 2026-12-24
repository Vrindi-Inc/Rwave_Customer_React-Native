import { Platform } from "react-native";

// Fixed colours, because the splash shows before the API theme is loaded.
export const brand = {
  splashBackground: "#1CADE4",
  splashGradient:
    "radial-gradient(circle farthest-corner at 50% 38%, #4FC3EC 0%, #1CADE4 45%, #0E8DC7 100%)",
  onSplash: "#FFFFFF",
  onSplashMuted: "rgba(255, 255, 255, 0.88)",
  accent: "#E7F36B",
} as const;

export const fonts = {
  regular: Platform.select({
    ios: "PlusJakartaSans-Regular",
    default: "PlusJakartaSans_400Regular",
  }),
  bold: Platform.select({
    ios: "PlusJakartaSans-Bold",
    default: "PlusJakartaSans_700Bold",
  }),
  extraBold: Platform.select({
    ios: "PlusJakartaSans-ExtraBold",
    default: "PlusJakartaSans_800ExtraBold",
  }),
} as const;
