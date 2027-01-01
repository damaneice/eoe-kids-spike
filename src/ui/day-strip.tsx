import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { lastSevenDays } from "@/domain/dates";
import type { DayMark, Streak } from "@/domain/streak";
import type { LocalDate } from "@/domain/types";
import { dayNumber, longDay, weekday } from "./day-names";
import { today as words } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

/**
 * Seven days share one row, so their words can't grow far, and shrink to stay on one line on a small
 * phone. Screen readers say the whole day.
 */
const ONE_LINE = {
  maxFontSizeMultiplier: 1.25,
  numberOfLines: 1,
  adjustsFontSizeToFit: true,
  minimumFontScale: 0.6,
} as const;

interface Props {
  streak: Streak;
  today: LocalDate;
  onOpen: (date: LocalDate) => void;
}

function spoken(date: LocalDate, mark: DayMark, isToday: boolean): string {
  const day = longDay(date);
  if (mark === "done") return words.dayDone(day);
  if (mark === "rest") return words.dayRest(day);
  if (mark !== "none") return words.dayOff(day, mark);
  return isToday ? words.dayToday(day) : words.dayMissed(day);
}

export function DayStrip({ streak, today, onOpen }: Props) {
  return (
    <View accessibilityLabel={words.lastSevenDays} style={styles.row}>
      {lastSevenDays(today).map((date) => {
        const mark = streak.markOf(date);
        const isToday = date === today;
        const below = mark === "done" || mark === "none" ? dayNumber(date) : words.dayMarks[mark];
        return (
          <Pressable
            key={date}
            accessibilityRole="button"
            accessibilityLabel={spoken(date, mark, isToday)}
            onPress={() => onOpen(date)}
            style={[styles.day, isToday && styles.today]}
          >
            <AppText {...ONE_LINE} style={styles.name}>
              {weekday(date)}
            </AppText>
            <View style={[styles.dot, dots[mark], mark === "none" && isToday && styles.waiting]}>
              <Mark mark={mark} />
            </View>
            <AppText {...ONE_LINE} style={styles.below}>
              {below}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A different shape for each kind of day, so color isn't the only sign. */
function Mark({ mark }: { mark: DayMark }) {
  if (mark === "none") return null;
  const line = { fill: "none", stroke: colors.ink, strokeLinecap: "round" } as const;
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      {mark === "done" && (
        <Path d="M4 10.5 L8.5 15 L16 6" {...line} strokeWidth={3} strokeLinejoin="round" />
      )}
      {mark === "rest" && (
        <Path d="M15.5 12.5 A7 7 0 1 1 8 4 A5.6 5.6 0 0 0 15.5 12.5 Z" fill={colors.chevron} />
      )}
      {mark === "sick" && <Path d="M10 4 L10 16 M4 10 L16 10" {...line} strokeWidth={3.4} />}
      {mark === "scope" && (
        <>
          <Circle cx={8.5} cy={8.5} r={5} {...line} strokeWidth={2.6} />
          <Path d="M12.5 12.5 L16.5 16.5" {...line} strokeWidth={3} />
        </>
      )}
    </Svg>
  );
}

const dots = StyleSheet.create({
  done: { backgroundColor: colors.picked },
  rest: { backgroundColor: colors.divider },
  sick: { backgroundColor: colors.divider },
  scope: { backgroundColor: colors.divider },
  none: { borderWidth: 2, borderColor: colors.divider },
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 2 },
  day: {
    flex: 1,
    minHeight: 76,
    paddingVertical: 4,
    borderRadius: 14,
    alignItems: "center",
    gap: 4,
  },
  today: { backgroundColor: colors.page },
  name: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 18 },
  below: { fontSize: 14, lineHeight: 18 },
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  waiting: { borderWidth: 3, borderStyle: "dashed", borderColor: colors.chevron },
});
