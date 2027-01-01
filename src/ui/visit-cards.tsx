import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { daysBetween } from "@/domain/medicine";
import type { Child, LocalDate } from "@/domain/types";
import { visitsSoon, type Visit } from "@/domain/visits";
import { LinkButton, PillButton } from "./buttons";
import { shortDay, shortDayYear } from "./day-names";
import { useFamily } from "./family-context";
import { Line } from "./line";
import { visits as words } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

/** Scopes and stretching in the next 14 days, on Today (03). */
export function VisitSoonCards({ child, today }: { child: Child; today: LocalDate }) {
  const { recordOf } = useFamily();
  return visitsSoon(recordOf(child.id)?.visits ?? [], today).map(({ id, kind, date }) => (
    <Line key={id} style={styles.card}>
      <View style={styles.grow}>
        <AppText variant="subheading">{words.kind[kind]}</AppText>
        <AppText variant="small">
          {words.soon(words.inDays(daysBetween(today, date)), shortDay(date))}
        </AppText>
      </View>
      <PillButton label={words.open} onPress={() => router.push("/scopes")} />
    </Line>
  ));
}

function ChangeLink({ visit }: { visit: Visit }) {
  return (
    <LinkButton
      label={words.change}
      spoken={words.changeNamed(words.kind[visit.kind], shortDay(visit.date))}
      onPress={() => router.push({ pathname: "/visit", params: { id: visit.id } })}
    />
  );
}

/** A visit today or later, with the clinic's own instructions (83). */
export function ComingVisit({ visit, today }: { visit: Visit; today: LocalDate }) {
  const { kind, date, prep, questions, report, eosinophils } = visit;
  const hasResults = report.trim() !== "" || eosinophils.trim() !== "";
  return (
    <View style={[styles.card, styles.coming]}>
      <Line>
        <View style={styles.grow}>
          <AppText variant="small" style={styles.when}>
            {words.inDays(daysBetween(today, date))}
          </AppText>
          <AppText variant="cardTitle">{shortDay(date)}</AppText>
          <AppText variant="strong">{words.kind[kind]}</AppText>
        </View>
        <ChangeLink visit={visit} />
      </Line>
      <View style={styles.prep}>
        <AppText style={styles.label}>{words.prep}</AppText>
        <AppText>{prep.trim() === "" ? words.noPrep : prep}</AppText>
      </View>
      {questions.trim() !== "" && (
        <View>
          <AppText style={styles.label}>{words.questions}</AppText>
          <AppText>{questions}</AppText>
        </View>
      )}
      {hasResults && <Results visit={visit} />}
    </View>
  );
}

/** A visit that's over, with its results (83). */
export function PastVisit({ visit }: { visit: Visit }) {
  return (
    <View style={styles.card}>
      <Line>
        <View style={styles.grow}>
          <AppText variant="heading">{shortDayYear(visit.date)}</AppText>
          <AppText>{words.kind[visit.kind]}</AppText>
        </View>
        <ChangeLink visit={visit} />
      </Line>
      <Results visit={visit} />
    </View>
  );
}

/** Exactly as typed. Never color, label, compare or explain these. */
function Results({ visit: { report, eosinophils } }: { visit: Visit }) {
  return (
    <>
      <AppText>
        <AppText style={styles.label}>{words.report}</AppText>{" "}
        {report.trim() === "" ? words.noReport : report}
      </AppText>
      {eosinophils.trim() !== "" && (
        <AppText>
          <AppText style={styles.label}>{words.eosinophils}</AppText> {eosinophils}
        </AppText>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 15,
    paddingVertical: 13,
    gap: 10,
  },
  coming: { borderColor: colors.ink },
  grow: { flexGrow: 1, flexShrink: 1 },
  when: { fontFamily: fonts.semibold, color: colors.quiet },
  prep: {
    backgroundColor: colors.page,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  label: { fontFamily: fonts.bold },
});
