import { Redirect, router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { foodsOutNow, type DietPhase } from "@/domain/diet";
import { LESSONS } from "@/domain/lessons";
import type { LocalDate } from "@/domain/types";
import { comingVisits } from "@/domain/visits";
import { badgesFor } from "@/ui/badge-list";
import { RowButton } from "@/ui/buttons";
import { ChildButtons } from "@/ui/choices";
import { clockWords } from "@/ui/clock-words";
import { shortDay } from "@/ui/day-names";
import { foodNames } from "@/ui/diet-steps";
import { useFamily } from "@/ui/family-context";
import { Screen, SkyHeader } from "@/ui/screen";
import { badges, common, diet, lessons, more, reminders, visits } from "@/ui/strings";
import { Tabs } from "@/ui/tabs";
import { AppText } from "@/ui/text";
import { useToday } from "@/ui/use-today";

/** More (99): everything that isn't a tab. */
export default function More() {
  const { child, childList, selectChild, recordOf, shared } = useFamily();
  const today = useToday();
  const record = child && recordOf(child.id);
  if (!record) return <Redirect href="/" />;

  const { names, checkIn, checkInTime } = shared.reminders;
  const earned = badgesFor(record, shared).filter((b) => b.level !== null).length;
  const checkInLine = checkIn ? more.checkInAt(clockWords(checkInTime)) : more.noCheckIn;

  const [nextVisit] = comingVisits(record.visits, today);

  return (
    <Screen
      action={<Tabs current="more" />}
      header={
        <SkyHeader>
          <AppText variant="bigTitle">{more.title}</AppText>
          <ChildButtons
            childList={childList}
            selectedId={child.id}
            onSelect={selectChild}
            label={common.childButtons}
          />
        </SkyHeader>
      }
    >
      <View style={styles.list}>
        <RowButton
          title={more.plan(child.name)}
          line={child.plan ? more.planAdded : more.planMissing}
          onPress={() => router.push("/plan")}
        />
        <RowButton
          title={more.report}
          line={more.reportLine}
          onPress={() => router.push("/report")}
        />
        <RowButton
          title={more.profile(child.name)}
          line={more.profileLine}
          onPress={() => router.push("/profile")}
        />
        <RowButton
          title={lessons.title}
          line={more.lessonsLine(shared.lessonsRead.length, LESSONS.length)}
          onPress={() => router.push("/lessons")}
        />
        <RowButton
          title={diet.title}
          line={dietLine(record.diet, today)}
          onPress={() => router.push("/diet")}
        />
        <RowButton
          title={visits.title}
          line={nextVisit ? visits.next(shortDay(nextVisit.date)) : visits.noneBooked}
          onPress={() => router.push("/scopes")}
        />
        <RowButton title={more.setUp} line={more.setUpLine} onPress={() => router.push("/setup")} />
        <RowButton
          title={badges.title}
          line={more.badgesLine(earned, child.name)}
          onPress={() => router.push("/badges")}
        />
        <RowButton
          title={reminders.title}
          line={`${checkInLine}, ${names ? more.namesShowing : more.namesHidden}`}
          onPress={() => router.push("/reminders")}
        />
      </View>
    </Screen>
  );
}

function dietLine(phases: DietPhase[], today: LocalDate): string {
  if (phases.length === 0) return diet.noPlan;
  const { groups, others } = foodsOutNow(phases, today);
  const out = foodNames(groups, others);
  return out ? diet.outNow(out) : diet.planAdded;
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingVertical: 18, gap: 12 },
});
