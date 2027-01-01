import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { ClockTime } from "@/domain/reminders";
import { clockWords } from "./clock-words";
import { Line } from "./line";
import { reminders as words } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

const DAY_MINUTES = 24 * 60;
const HOUR = 60;
const MINUTE_STEP = 5;

function shifted(time: ClockTime, by: number): ClockTime {
  const [hours, minutes] = time.split(":").map(Number);
  const total = ((hours ?? 0) * HOUR + (minutes ?? 0) + by + DAY_MINUTES) % DAY_MINUTES;
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(Math.floor(total / HOUR))}:${two(total % HOUR)}`;
}

interface TimeFieldProps {
  label: string;
  value: ClockTime;
  onChange: (time: ClockTime) => void;
}

/** A time of day. Tapping it opens buttons for the hour and the minutes. */
export function TimeField({ label, value, onChange }: TimeFieldProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.field}>
      <Line>
        <AppText variant="strong">{label}</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${clockWords(value)}`}
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
          style={styles.box}
        >
          <AppText style={styles.value}>{clockWords(value)}</AppText>
          <Svg width={20} height={20} viewBox="0 0 24 24">
            <Path
              d="M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 Z M12 7.5 V12 L15 14"
              fill="none"
              stroke={colors.ink}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
      </Line>
      {open && (
        <View style={styles.steps}>
          <Steps label={words.hour} onStep={(by) => onChange(shifted(value, by * HOUR))} />
          <Steps
            label={words.minutes}
            onStep={(by) => onChange(shifted(value, by * MINUTE_STEP))}
          />
        </View>
      )}
    </View>
  );
}

function Steps({ label, onStep }: { label: string; onStep: (by: 1 | -1) => void }) {
  return (
    <Line>
      <AppText>{label}</AppText>
      <View style={styles.pair}>
        <Step label={words.earlier} field={label} onPress={() => onStep(-1)} />
        <Step label={words.later} field={label} onPress={() => onStep(1)} />
      </View>
    </Line>
  );
}

function Step({ label, field, onPress }: { label: string; field: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${field}, ${label}`}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}
    >
      <AppText maxFontSizeMultiplier={1.6} style={styles.stepLabel}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: 10 },
  box: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: colors.boxEdge,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  value: { fontFamily: fonts.semibold },
  steps: { gap: 8, padding: 12, borderRadius: 18, backgroundColor: colors.page },
  pair: { flexDirection: "row", gap: 8 },
  step: {
    minHeight: 46,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: colors.answerEdge,
    borderRadius: 23,
    backgroundColor: colors.card,
  },
  stepLabel: { fontFamily: fonts.semibold },
  pressed: { opacity: 0.75 },
});
