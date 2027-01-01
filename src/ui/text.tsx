import { StyleSheet, Text, type TextProps } from "react-native";
import { colors, fonts } from "./theme";

type Variant = keyof typeof variants;

/** The iOS text style each size grows with. */
const ramps = {
  title: "largeTitle",
  bigTitle: "largeTitle",
  cardTitle: "title2",
  heading: "title3",
  subheading: "headline",
  body: "body",
  strong: "body",
  large: "body",
  small: "subheadline",
} as const;

const headings: Variant[] = ["title", "bigTitle", "cardTitle", "heading", "subheading"];

interface Props extends TextProps {
  variant?: Variant;
}

export function AppText({ variant = "body", style, ...rest }: Props) {
  return (
    <Text
      accessibilityRole={headings.includes(variant) ? "header" : undefined}
      dynamicTypeRamp={ramps[variant]}
      {...rest}
      style={[styles.base, variants[variant], style]}
    />
  );
}

const styles = StyleSheet.create({ base: { color: colors.ink } });

const variants = StyleSheet.create({
  title: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 35, letterSpacing: -0.6 },
  bigTitle: { fontFamily: fonts.heading, fontSize: 36, lineHeight: 40, letterSpacing: -0.7 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 24, lineHeight: 28, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 24 },
  subheading: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 23 },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 23 },
  large: { fontFamily: fonts.regular, fontSize: 19, lineHeight: 27 },
  small: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 20 },
});
