import { StyleSheet, View } from "react-native";
import type { Child, LocalDate } from "@/domain/types";
import { weekOf, type WeeklyAnswer } from "@/domain/weekly";
import { Choices, everyLabel } from "./choices";
import { useFamily } from "./family-context";
import { patterns as words } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";
import { useSave } from "./use-save";

interface WeeklyQuestionProps {
  child: Child;
  answers: WeeklyAnswer[];
  today: LocalDate;
}

/** Asked once a week, from Sunday to Saturday. Each tap saves, and it can be changed all week. */
export function WeeklyQuestion({ child, answers, today }: WeeklyQuestionProps) {
  const { update } = useFamily();
  const save = useSave();
  const week = weekOf(today);
  const answer = answers.find((a) => a.week === week);

  const change = (next: WeeklyAnswer) =>
    void save(async () => {
      await update((family) => family.saveWeeklyAnswer(child.id, next, today));
    });
  const toggled = ({ changes }: WeeklyAnswer, picked: WeeklyAnswer["changes"][number]) =>
    changes.includes(picked) ? changes.filter((c) => c !== picked) : [...changes, picked];

  return (
    <View style={styles.card}>
      <View>
        <AppText variant="small" style={styles.quiet}>
          {words.onceAWeek}
        </AppText>
        <AppText variant="heading">{words.question(child.name)}</AppText>
      </View>
      <Choices
        options={everyLabel(words.amounts)}
        labels={words.amounts}
        picked={answer ? [answer.amount] : []}
        onPick={(amount) => change({ week, amount, changes: answer?.changes ?? [] })}
      />
      {answer && answer.amount !== "no" && (
        <Choices
          options={everyLabel(words.changes)}
          labels={words.changes}
          picked={answer.changes}
          onPick={(picked) => change({ ...answer, changes: toggled(answer, picked) })}
        />
      )}
      {answer && (
        <View accessibilityLiveRegion="polite">
          <AppText variant="strong">{answer.amount === "lot" ? words.aLot : words.thanks}</AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 12,
  },
  quiet: { color: colors.quiet, fontFamily: fonts.semibold },
});
