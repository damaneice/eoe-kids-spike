import { Pressable, StyleSheet, View } from "react-native";
import type { Child } from "@/domain/types";
import { common, labels } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

interface ChoicesProps<T extends string> {
  options: readonly T[];
  labels: Record<T, string>;
  picked: readonly T[];
  onPick: (choice: T) => void;
  shape?: "chip" | "row";
}

/** Answer buttons. A picked one turns yellow and gets a check mark, so color isn't the only sign. */
export function Choices<T extends string>(props: ChoicesProps<T>) {
  const { options, picked, onPick, shape = "chip" } = props;
  return (
    <View style={shape === "row" ? styles.rows : styles.chips}>
      {options.map((option) => {
        const on = picked.includes(option);
        const label = props.labels[option];
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected: on }}
            onPress={() => onPick(option)}
            style={[styles.choice, shape === "row" ? styles.row : styles.chip, on && styles.picked]}
          >
            <AppText style={shape === "row" ? styles.rowLabel : styles.chipLabel}>
              {on ? common.selected : ""}
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Tapping the picked answer again clears it. */
export function pickOrClear<T>(current: T | null, choice: T): T | null {
  return current === choice ? null : choice;
}

export function everyLabel<T extends string>(from: Record<T, string>): T[] {
  return Object.keys(from) as T[];
}

export function childLabel(child: Child): string {
  return child.name || labels.ageShort[child.ageGroup];
}

interface ChildButtonsProps {
  childList: Child[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  label: string;
}

/** Switches whose information is showing. Hidden when there's only one child. */
export function ChildButtons({ childList, selectedId, onSelect, label }: ChildButtonsProps) {
  if (childList.length < 2) return null;
  return (
    <View accessibilityLabel={label} style={styles.childRow}>
      {childList.map((child) => {
        const on = child.id === selectedId;
        return (
          <Pressable
            key={child.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(child.id)}
            style={[styles.child, on && styles.childOn]}
          >
            <AppText style={[styles.childLabel, on && styles.childLabelOn]}>
              {childLabel(child)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rows: { gap: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: { borderWidth: 2, borderColor: colors.answerEdge, backgroundColor: colors.card },
  row: {
    minHeight: 58,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 10,
    justifyContent: "center",
  },
  chip: {
    minHeight: 46,
    borderRadius: 23,
    paddingHorizontal: 15,
    paddingVertical: 6,
    justifyContent: "center",
  },
  picked: { backgroundColor: colors.picked, borderColor: colors.ink },
  rowLabel: { fontFamily: fonts.bold, fontSize: 18 },
  chipLabel: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 20 },
  childRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  child: {
    flexGrow: 1,
    minWidth: 72,
    minHeight: 44,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 22,
    paddingHorizontal: 12,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  childOn: { backgroundColor: colors.ink },
  childLabel: { fontFamily: fonts.bold, fontSize: 16 },
  childLabelOn: { color: colors.card },
});
