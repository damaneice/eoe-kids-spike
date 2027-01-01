import { StyleSheet, View } from "react-native";
import { beforeAndAfter } from "@/domain/before-after";
import type { Counted } from "@/domain/patterns";
import type { LocalDate } from "@/domain/types";
import type { ChildRecord } from "@/family";
import { monthDay } from "./day-names";
import { changeQuestion, describeChange } from "./describe-care";
import { careChanges, patterns as words } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

const ROWS: { what: Counted; label: string }[] = [
  { what: "hard", label: words.hard },
  { what: "tricks", label: words.daysWithTricks },
];

/** The days before and after a treatment (91). It always ends with the scope sentence. */
export function ChangeCard({ record, today }: { record: ChildRecord; today: LocalDate }) {
  const found = beforeAndAfter({ ...record, checkIns: record.diary.checkIns }, today);
  if (!found) {
    return (
      <View style={styles.card}>
        <AppText variant="heading">{words.change}</AppText>
        <AppText>{words.changeWait}</AppText>
      </View>
    );
  }

  const { since, before, after, verdict, alsoChanged } = found;
  const others = alsoChanged.map((c) => careChanges.on(describeChange(c), monthDay(c.date)));
  return (
    <View style={styles.card}>
      <AppText variant="heading">{changeQuestion(since)}</AppText>
      {since.kind === "first-marked" && (
        <AppText variant="small">{careChanges.mayBeEarlier(monthDay(since.date))}</AppText>
      )}
      {ROWS.map(({ what, label }) => (
        <View key={what} style={styles.row}>
          <AppText variant="strong">{label}</AppText>
          <View style={styles.sides}>
            <Side when={words.before} count={words.countOf(before[what], before.days)} />
            <Side when={words.after} count={words.countOf(after[what], after.days)} />
          </View>
        </View>
      ))}
      <AppText>{words.verdict[verdict]}</AppText>
      <AppText>
        <AppText style={styles.bold}>{words.alsoChanged}</AppText>{" "}
        {others.join(" ") || careChanges.nothingElse}
      </AppText>
      <View style={styles.scope}>
        <AppText style={styles.bold}>{words.onlyAScope}</AppText>
      </View>
    </View>
  );
}

function Side({ when, count }: { when: string; count: string }) {
  return (
    <View accessible style={styles.side}>
      <AppText variant="small" style={styles.quiet}>
        {when}
      </AppText>
      <AppText style={styles.bold}>{count}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 10,
  },
  row: { borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: 10, gap: 4 },
  sides: { flexDirection: "row", gap: 12 },
  side: { flex: 1 },
  quiet: { color: colors.quiet },
  bold: { fontFamily: fonts.bold },
  scope: {
    backgroundColor: colors.picked,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
