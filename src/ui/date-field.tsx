import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { addDays, atNoon, localDate } from "@/domain/dates";
import type { LocalDate } from "@/domain/types";
import { dayNumber, longDay, monthYear, shortDay } from "./day-names";
import { medicineExtras, medicineForm } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

/** Seven days share a row, so they can't grow far. VoiceOver reads the whole date. */
const CALENDAR_MAX_SCALE = 1.35;
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

interface DateFieldProps {
  label: string;
  value: LocalDate | null;
  onChange: (date: LocalDate | null) => void;
  /** The day to open the calendar near when nothing is picked. */
  today: LocalDate;
  first?: LocalDate;
  last?: LocalDate;
}

/**
 * A date the family picks. Apple's own picker always starts on a date, which could be saved by
 * mistake, so this one stays blank until a day is tapped. Tapping that day again clears it.
 */
export function DateField({ label, value, onChange, today, first, last }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const pick = (date: LocalDate) => {
    onChange(date === value ? null : date);
    setOpen(false);
  };
  return (
    <View style={styles.field}>
      <AppText variant="subheading" accessibilityRole="none">
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value ? longDay(value) : medicineForm.notAdded}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.box}
      >
        <AppText style={styles.value}>{value ? shortDay(value) : ""}</AppText>
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path
            d="M4 6 H20 V20 H4 Z M4 10.5 H20 M8.5 3 V7 M15.5 3 V7"
            fill="none"
            stroke={colors.ink}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Pressable>
      {open && (
        <Calendar start={value ?? today} picked={value} first={first} last={last} onPick={pick} />
      )}
    </View>
  );
}

function monthStart(date: LocalDate): LocalDate {
  return `${date.slice(0, 7)}-01`;
}

function monthLater(month: LocalDate, by: 1 | -1): LocalDate {
  const at = atNoon(month);
  at.setMonth(at.getMonth() + by);
  return localDate(at);
}

/** The month's days, with blanks before the first so it lands under its weekday. */
function monthCells(month: LocalDate): (LocalDate | null)[] {
  const next = monthLater(month, 1);
  const cells: (LocalDate | null)[] = Array.from({ length: atNoon(month).getDay() }, () => null);
  for (let day = month; day < next; day = addDays(day, 1)) cells.push(day);
  return cells;
}

interface CalendarProps {
  start: LocalDate;
  picked: LocalDate | null;
  first?: LocalDate;
  last?: LocalDate;
  onPick: (date: LocalDate) => void;
}

function Calendar({ start, picked, first, last, onPick }: CalendarProps) {
  const [month, setMonth] = useState(() => monthStart(start));
  const hasBefore = !first || month > first;
  const hasAfter = !last || monthLater(month, 1) <= last;
  return (
    <View style={styles.calendar}>
      <View style={styles.monthRow}>
        <MonthArrow
          label={medicineExtras.previousMonth}
          shape="M15 4 L7 12 L15 20"
          onPress={hasBefore ? () => setMonth(monthLater(month, -1)) : undefined}
        />
        <AppText variant="subheading" style={styles.month}>
          {monthYear(month)}
        </AppText>
        <MonthArrow
          label={medicineExtras.nextMonth}
          shape="M9 4 L17 12 L9 20"
          onPress={hasAfter ? () => setMonth(monthLater(month, 1)) : undefined}
        />
      </View>
      <View style={styles.grid}>
        {WEEKDAYS.map((letter, i) => (
          <View key={i} aria-hidden style={styles.cell}>
            <AppText maxFontSizeMultiplier={CALENDAR_MAX_SCALE} style={styles.weekday}>
              {letter}
            </AppText>
          </View>
        ))}
        {monthCells(month).map((date, i) => {
          if (!date) return <View key={i} style={styles.cell} />;
          const off = (!!first && date < first) || (!!last && date > last);
          const on = date === picked;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={longDay(date)}
              accessibilityState={{ selected: on, disabled: off }}
              disabled={off}
              onPress={() => onPick(date)}
              style={[styles.cell, on && styles.picked]}
            >
              <AppText
                maxFontSizeMultiplier={CALENDAR_MAX_SCALE}
                style={[styles.day, off && styles.dayOff]}
              >
                {dayNumber(date)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

interface MonthArrowProps {
  label: string;
  shape: string;
  onPress?: () => void;
}

function MonthArrow({ label, shape, onPress }: MonthArrowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={styles.arrow}
    >
      <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path
          d={shape}
          fill="none"
          stroke={onPress ? colors.ink : colors.divider}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: 10 },
  box: {
    minHeight: 52,
    borderWidth: 2,
    borderColor: colors.boxEdge,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  value: { fontSize: 18, flexShrink: 1 },
  calendar: { backgroundColor: colors.card, borderRadius: 20, padding: 10 },
  monthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  month: { flexShrink: 1, textAlign: "center" },
  arrow: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: {
    width: `${100 / 7}%`,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 14,
  },
  picked: { backgroundColor: colors.picked, borderColor: colors.ink },
  weekday: { fontFamily: fonts.bold, fontSize: 14, color: colors.quiet },
  day: { fontFamily: fonts.semibold, fontSize: 17 },
  dayOff: { color: colors.answerEdge },
});
