import { Platform } from "react-native";

/** docs/handoff/6-look-and-feel.md. Red is only for the emergency button and safety notes. */
export const colors = {
  ink: "#12304F",
  sky: "#92D2F6",
  path: "#C6E8FB",
  page: "#EEF5FB",
  card: "#FFFFFF",
  divider: "#CFE0EE",
  answerEdge: "#AFC8DC",
  boxEdge: "#6484A0",
  quiet: "#37597A",
  notReadyInk: "#2B4A68",
  placeholder: "#5F6F7E",
  chevron: "#3B6A94",
  picked: "#FFC533",
  /** The bite of food in the path pictures. */
  food: "#F0742E",
  /** The two chart colors passed a color-blindness check. */
  hardDays: "#EB6A20",
  trickDays: "#2672B5",
  emergency: "#B3201A",
  emergencyInk: "#8F140F",
};

/**
 * Built into the app by the expo-font plugin, so they never load late. iPhones know a font by its
 * PostScript name, and Android by its file name.
 */
const iosFonts = {
  heading: "BricolageGrotesque-ExtraBold",
  regular: "Figtree-Regular",
  semibold: "Figtree-SemiBold",
  bold: "Figtree-Bold",
};
const androidFonts = {
  heading: "BricolageGrotesque_800ExtraBold",
  regular: "Figtree_400Regular",
  semibold: "Figtree_600SemiBold",
  bold: "Figtree_700Bold",
};
export const fonts = Platform.OS === "android" ? androidFonts : iosFonts;
