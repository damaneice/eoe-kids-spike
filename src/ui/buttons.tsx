import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path, SvgXml } from "react-native-svg";
import { common } from "./strings";
import { TEDDY_WORRIED } from "./teddy-art";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

/** The bar at the bottom can't scroll, so its words stop growing before they fill the screen. */
const BAR_MAX_SCALE = 1.6;

type Kind = "main" | "outline" | "notReady" | "plain" | "safety";

interface BigButtonProps {
  label: string;
  onPress: () => void;
  kind?: Kind;
}

export function BigButton({ label, onPress, kind = "main" }: BigButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, kinds[kind], pressed && styles.pressed]}
    >
      <AppText
        variant="subheading"
        accessibilityRole="none"
        maxFontSizeMultiplier={BAR_MAX_SCALE}
        style={[styles.label, { color: kindInk[kind] }]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

/** The places with a red button. `trouble` is when saved notes won't open. */
export type EmergencyFrom = "setup" | "check-in" | "trouble";

/** Opens the emergency screen in one tap. */
export function RedButton({ from }: { from: EmergencyFrom }) {
  const open = () => router.push({ pathname: "/stuck", params: { from } });
  return (
    <Pressable
      accessibilityRole="button"
      onPress={open}
      style={({ pressed }) => [styles.button, styles.red, pressed && styles.pressed]}
    >
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        <SvgXml xml={TEDDY_WORRIED} width={44} height={44} />
      </View>
      <AppText
        variant="subheading"
        accessibilityRole="none"
        maxFontSizeMultiplier={BAR_MAX_SCALE}
        style={styles.redLabel}
      >
        {common.redButton}
      </AppText>
    </Pressable>
  );
}

interface LinkButtonProps {
  label: string;
  onPress: () => void;
  /** What a screen reader says, if the words need more around them. */
  spoken?: string;
}

export function LinkButton({ label, onPress, spoken }: LinkButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <AppText style={styles.linkLabel}>{label}</AppText>
    </Pressable>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={common.back}
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}
    >
      <Svg width={24} height={24} viewBox="0 0 24 24">
        <Path
          d="M15 4 L7 12 L15 20"
          fill="none"
          stroke={colors.ink}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

export function CloseButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}
    >
      <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path
          d="M4 4 L20 20 M20 4 L4 20"
          stroke={colors.ink}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </Svg>
    </Pressable>
  );
}

interface PillButtonProps {
  label: string;
  onPress: () => void;
  /** Yellow, for something that's done. */
  on?: boolean;
  /** What a screen reader says, if the words need more around them. */
  spoken?: string;
}

/** A small button that sits beside or inside a card's words. */
export function PillButton({ label, onPress, on, spoken }: PillButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      accessibilityState={on === undefined ? undefined : { selected: on }}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, on && styles.pillOn, pressed && styles.pressed]}
    >
      <AppText style={styles.pillLabel}>{label}</AppText>
    </Pressable>
  );
}

interface RowButtonProps {
  title: string;
  line: string;
  onPress: () => void;
}

export function RowButton({ title, line, onPress }: RowButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.rowText}>
        <AppText variant="subheading" accessibilityRole="none">
          {title}
        </AppText>
        <AppText variant="small">{line}</AppText>
      </View>
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path
          d="M9 4 L17 12 L9 20"
          fill="none"
          stroke={colors.chevron}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

const kindInk: Record<Kind, string> = {
  main: colors.card,
  outline: colors.ink,
  notReady: colors.notReadyInk,
  plain: colors.ink,
  safety: colors.emergencyInk,
};

const kinds = StyleSheet.create({
  main: { backgroundColor: colors.ink, borderColor: colors.ink },
  outline: { backgroundColor: colors.card, borderColor: colors.ink },
  notReady: { backgroundColor: colors.divider, borderColor: colors.divider },
  plain: { backgroundColor: colors.card, borderColor: colors.card },
  safety: { backgroundColor: colors.card, borderColor: colors.emergency },
});

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 26,
    borderWidth: 2,
    paddingHorizontal: 16,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  label: { textAlign: "center", flexShrink: 1 },
  red: {
    backgroundColor: colors.emergency,
    borderColor: colors.emergency,
    borderWidth: 0,
    paddingVertical: 4,
  },
  redLabel: { color: colors.card, flexShrink: 1 },
  link: { minHeight: 48, paddingHorizontal: 4, justifyContent: "center" },
  linkLabel: { fontFamily: fonts.bold, textDecorationLine: "underline" },
  back: {
    width: 48,
    height: 48,
    marginLeft: -10,
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    minHeight: 48,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  pillOn: { backgroundColor: colors.picked },
  pillLabel: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 20 },
  row: {
    backgroundColor: colors.card,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowText: { flex: 1 },
  pressed: { opacity: 0.75 },
});
