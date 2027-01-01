import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { addDays } from "@/domain/dates";
import type { LocalDate } from "@/domain/types";
import { BigButton, CloseButton } from "@/ui/buttons";
import { DateField } from "@/ui/date-field";
import { shortDay } from "@/ui/day-names";
import { useFamily } from "@/ui/family-context";
import { Body, Screen, SkyHeader } from "@/ui/screen";
import { common, shotForm as words } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { useSay } from "@/ui/toast";
import { useMedicine } from "@/ui/use-medicine";
import { useSave } from "@/ui/use-save";
import { useToday } from "@/ui/use-today";

/**
 * Shot given late (66), or not given yet or moved (67). The next date always starts blank, and
 * only ever holds what the family picks. Never suggest one here.
 */
export default function ShotDateScreen() {
  const { id, what } = useLocalSearchParams<{ id: string; what: "given" | "moved" }>();
  const found = useMedicine(id);
  const { update } = useFamily();
  const today = useToday();
  const [givenOn, setGivenOn] = useState<LocalDate>(today);
  const [nextShot, setNextShot] = useState<LocalDate | null>(null);
  const save = useSave();
  const say = useSay();
  if (!found) return <Redirect href="/medicines" />;

  const medicineId = found.record.medicine.id;
  const given = what === "given";
  const changeGivenOn = (date: LocalDate | null) => {
    if (!date) return;
    setGivenOn(date);
    if (nextShot && nextShot <= date) setNextShot(null);
  };
  const saveDate = () =>
    save(async () => {
      await update((family) =>
        given
          ? family.recordLateShot({ medicineId, givenOn, nextShot }, today)
          : family.moveShot(medicineId, nextShot),
      );
      say(nextShot ? words.savedNext(shortDay(nextShot)) : words.savedAfterCall);
      router.back();
    });

  return (
    <Screen
      header={
        <SkyHeader>
          <CloseButton label={words.close} onPress={() => router.back()} />
          <AppText variant="title">{words.noGuess}</AppText>
        </SkyHeader>
      }
      action={<BigButton label={common.save} onPress={() => void saveDate()} />}
    >
      <Body>
        <View style={styles.card}>
          <AppText>{words.rules}</AppText>
          <AppText variant="strong">{words.check}</AppText>
        </View>
        {given && (
          <DateField
            label={words.gaveOn}
            value={givenOn}
            onChange={changeGivenOn}
            today={today}
            last={today}
          />
        )}
        <DateField
          label={given ? words.nextDate : words.newDate}
          value={nextShot}
          onChange={setNextShot}
          today={today}
          first={given ? addDays(givenOn, 1) : today}
        />
        <AppText>{words.blankOk}</AppText>
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 8,
  },
});
