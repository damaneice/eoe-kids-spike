import { Redirect, router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { DAYS_FOR_CHANGE, patternsOf, type BeforeAndAfter } from "@/domain/patterns";
import type { LocalDate } from "@/domain/types";
import type { ChildRecord } from "@/family";
import { BigButton } from "@/ui/buttons";
import { ChangeCard } from "@/ui/change-card";
import { ChildButtons } from "@/ui/choices";
import { describeStuck, describeTextures } from "@/ui/describe-care";
import { useFamily } from "@/ui/family-context";
import { Screen, SkyHeader } from "@/ui/screen";
import { common, patterns as words } from "@/ui/strings";
import { Tabs } from "@/ui/tabs";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";
import { useToday } from "@/ui/use-today";
import { WeekChart } from "@/ui/week-chart";
import { WeeklyQuestion } from "@/ui/weekly-question";

/** Patterns (90 to 92). */
export default function PatternsScreen() {
  const { child, childList, selectChild, recordOf } = useFamily();
  const today = useToday();
  const record = child && recordOf(child.id);
  if (!record) return <Redirect href="/" />;

  return (
    <Screen
      action={<Tabs current="patterns" />}
      header={
        <SkyHeader>
          <AppText variant="bigTitle">{words.title}</AppText>
          <ChildButtons
            childList={childList}
            selectedId={record.child.id}
            onSelect={selectChild}
            label={common.childButtons}
          />
        </SkyHeader>
      }
    >
      <View style={styles.list}>
        <WeeklyQuestion child={record.child} answers={record.weekly} today={today} />
        <Found record={record} today={today} />
      </View>
    </Screen>
  );
}

function Found({ record, today }: { record: ChildRecord; today: LocalDate }) {
  const { checkIns } = record.diary;
  if (checkIns.length === 0) {
    return (
      <View style={styles.card}>
        <AppText>{words.empty}</AppText>
      </View>
    );
  }

  const found = patternsOf(checkIns, today);
  const { from, to } = found.period;
  const stuck = record.stuckEvents.filter((e) => e.date >= from && e.date <= to);
  return (
    <>
      {found.hiding && <HidingCard {...found.hiding} />}
      <WeekChart weeks={found.weeks} what="hard" />
      <WeekChart weeks={found.weeks} what="tricks" />
      {found.days < DAYS_FOR_CHANGE && (
        <AppText variant="small" style={styles.inset}>
          {words.early(found.days)}
        </AppText>
      )}
      <View style={styles.card}>
        <AppText variant="heading">{words.alsoNoted}</AppText>
        <Noted label={words.threwUp} text={words.days(found.threwUp)} />
        <Noted label={words.gotStuck} text={stuck.map(describeStuck).join("\n")} />
        <Noted label={words.hardToGetDown} text={describeTextures(found.textures)} />
      </View>
      <ChangeCard record={record} today={today} />
      <BigButton label={words.makeReport} onPress={() => router.push("/report")} />
    </>
  );
}

/** An easy day can hide trouble, so this comes before the charts. */
function HidingCard(halves: BeforeAndAfter) {
  return (
    <View style={[styles.card, styles.hiding]}>
      <AppText variant="cardTitle" style={styles.light}>
        {words.hiding}
      </AppText>
      <AppText style={styles.light}>{words.hidingCounts(halves)}</AppText>
      <AppText style={[styles.light, styles.bold]}>{words.hidingTell}</AppText>
      <AppText style={styles.light}>{words.onlyAScope}</AppText>
    </View>
  );
}

function Noted({ label, text }: { label: string; text: string }) {
  return (
    <View accessible style={styles.noted}>
      <AppText>{label}</AppText>
      <AppText style={styles.bold}>{text || words.noneNoted}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 24, gap: 14 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  hiding: { backgroundColor: colors.ink, gap: 8 },
  light: { color: colors.card },
  bold: { fontFamily: fonts.bold },
  inset: { marginHorizontal: 4 },
  noted: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    marginTop: 8,
    paddingTop: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: 12,
  },
});
