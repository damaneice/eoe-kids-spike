import { Redirect, router, useLocalSearchParams } from "expo-router";
import type { DayOffKind } from "@/domain/types";
import { BackButton, BigButton, RowButton } from "@/ui/buttons";
import { shortDay } from "@/ui/day-names";
import { useFamily } from "@/ui/family-context";
import { Body, Note, Screen, Section, SkyHeader } from "@/ui/screen";
import { dayOff } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { useSay } from "@/ui/toast";
import { useSave } from "@/ui/use-save";
import { useToday } from "@/ui/use-today";

/** Sick day or scope day (06). */
export default function DayOffScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { child, update } = useFamily();
  const today = useToday();
  const save = useSave();
  const say = useSay();
  if (!child || !date) return <Redirect href="/" />;

  const mark = (kind: DayOffKind) =>
    void save(async () => {
      await update((family) => family.markDayOff(child.id, { date, kind }, today));
      say(dayOff.saved);
      router.dismissTo("/");
    });

  return (
    <Screen
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{dayOff.title}</AppText>
          <AppText>{dayOff.intro(date === today ? null : shortDay(date))}</AppText>
        </SkyHeader>
      }
      action={<BigButton label={dayOff.neverMind} kind="outline" onPress={() => router.back()} />}
    >
      <Body>
        <Section>
          <RowButton title={dayOff.sick} line={dayOff.sickLine} onPress={() => mark("sick")} />
          <RowButton title={dayOff.scope} line={dayOff.scopeLine} onPress={() => mark("scope")} />
        </Section>
        <Note safety>{dayOff.drinking}</Note>
      </Body>
    </Screen>
  );
}
