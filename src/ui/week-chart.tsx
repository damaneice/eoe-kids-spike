import { StyleSheet, useWindowDimensions, View } from "react-native";
import type { Counted, Week } from "@/domain/patterns";
import { monthDay } from "./day-names";
import { patterns as words } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

/** Room a column needs for its longest word at the normal text size. */
const COLUMN_WORD = 33;
/** Everything on the row that isn't a column: the edges, the card's padding and five gaps. */
const AROUND_COLUMNS = 98;
const TRACK = 92;
const DAYS_IN_WEEK = 7;

const CHARTS = {
  hard: {
    title: words.hard,
    meaning: words.hardMeaning,
    spoken: words.hardSpoken,
    color: colors.hardDays,
  },
  tricks: {
    title: words.tricks,
    meaning: words.tricksMeaning,
    spoken: words.tricksSpoken,
    color: colors.trickDays,
  },
};

interface WeekChartProps {
  weeks: Week[];
  what: Counted;
}

/** Six weeks of one kind of day. The two kinds never share a chart. */
export function WeekChart({ weeks, what }: WeekChartProps) {
  const { width, fontScale } = useWindowDimensions();
  const { title, meaning, spoken, color } = CHARTS[what];
  const fits = COLUMN_WORD * fontScale <= (width - AROUND_COLUMNS) / weeks.length;
  const Bar = fits ? UprightBar : WideBar;
  return (
    <View style={styles.card}>
      <AppText variant="heading">{title}</AppText>
      <AppText variant="small">{meaning}</AppText>
      <View style={fits ? styles.columns : styles.rows}>
        {weeks.map((week) => {
          const day = monthDay(week.starts);
          const count = week.days > 0 ? spoken(week[what], week.days) : words.noCheckIns;
          return (
            <View
              key={week.starts}
              accessible
              accessibilityRole="image"
              accessibilityLabel={words.weekSpoken(day, count)}
              style={fits ? styles.column : styles.row}
            >
              <Bar day={day} count={week[what]} days={week.days} color={color} />
            </View>
          );
        })}
      </View>
    </View>
  );
}

interface BarProps {
  day: string;
  count: number;
  days: number;
  color: string;
}

function UprightBar({ day, count, days, color }: BarProps) {
  const height = (count / DAYS_IN_WEEK) * TRACK;
  return (
    <>
      <AppText style={styles.count}>{days > 0 ? count : words.noCount}</AppText>
      <View style={styles.track}>
        <View style={[styles.upright, { height, backgroundColor: color }]} />
      </View>
      <AppText style={styles.under}>{days > 0 ? words.ofDays(days) : words.noDays}</AppText>
      <AppText style={[styles.under, styles.quiet]}>{day}</AppText>
    </>
  );
}

/** When the text is too large for six columns. */
function WideBar({ day, count, days, color }: BarProps) {
  return (
    <>
      <AppText variant="small">
        {day}: <Count count={count} days={days} />
      </AppText>
      <View style={styles.wideTrack}>
        <View
          style={[
            styles.wide,
            { width: `${(count / DAYS_IN_WEEK) * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
    </>
  );
}

function Count({ count, days }: Pick<BarProps, "count" | "days">) {
  return (
    <AppText variant="small" style={styles.bold}>
      {days > 0 ? words.countOf(count, days) : words.noDays}
    </AppText>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  columns: { flexDirection: "row", gap: 6, marginTop: 12 },
  column: { flex: 1, alignItems: "center", gap: 4 },
  rows: { gap: 12, marginTop: 12 },
  row: { gap: 4 },
  count: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
  track: {
    width: 24,
    height: TRACK + 2,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderBottomWidth: 2,
    borderBottomColor: colors.answerEdge,
    backgroundColor: colors.page,
    justifyContent: "flex-end",
  },
  upright: { borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  under: { fontSize: 14, lineHeight: 17, textAlign: "center" },
  quiet: { color: colors.quiet },
  bold: { fontFamily: fonts.bold },
  wideTrack: { height: 14, borderRadius: 4, backgroundColor: colors.page },
  wide: { height: 14, borderRadius: 4 },
});
