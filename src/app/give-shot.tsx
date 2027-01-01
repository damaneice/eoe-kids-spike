import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { isDupixent, type ShotSpot } from "@/domain/medicine";
import { BigButton, CloseButton } from "@/ui/buttons";
import { shortDay } from "@/ui/day-names";
import { useFamily } from "@/ui/family-context";
import { Body, Note, Screen, SkyHeader } from "@/ui/screen";
import { ShotSpots } from "@/ui/shot-spots";
import { common, labels, shotForm as words } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { useSay } from "@/ui/toast";
import { useMedicine } from "@/ui/use-medicine";
import { useSave } from "@/ui/use-save";
import { useToday } from "@/ui/use-today";

/** Where did the shot go? (63, 64). Only for a shot given on the day it was due. */
export default function GiveShotScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = useMedicine(id);
  const { update } = useFamily();
  const [spot, setSpot] = useState<ShotSpot | null>(null);
  const today = useToday();
  const save = useSave();
  const say = useSay();
  if (!found) return <Redirect href="/medicines" />;

  const { child, record } = found;
  const { medicine, shots } = record;
  const last = shots.at(-1)?.spot ?? null;
  const recordShot = () =>
    save(async () => {
      const next = await update((family) => family.giveShot(medicine.id, spot, today));
      say(next ? words.savedNext(shortDay(next)) : words.savedNoDate);
      router.back();
    });

  return (
    <Screen
      header={
        <SkyHeader>
          <CloseButton label={words.close} onPress={() => router.back()} />
          <AppText variant="title">{words.where}</AppText>
          <AppText>
            {last ? words.lastTime(labels.shotSpot[last].toLowerCase()) : words.newSpot}
          </AppText>
        </SkyHeader>
      }
      action={
        <BigButton
          label={spot ? common.save : words.saveNoSpot}
          onPress={() => void recordShot()}
        />
      }
    >
      <Body>
        <ShotSpots picked={spot} lastUsed={last} onPick={(x) => setSpot(x === spot ? null : x)} />
        <View style={styles.words}>
          <AppText variant="heading" accessibilityRole="none" style={styles.centered}>
            {spot ? labels.shotSpot[spot] : words.tapSpot}
          </AppText>
          <AppText variant="small" style={styles.centered}>
            {words.leftAndRight}
          </AppText>
        </View>
        {spot !== null && spot === last && <Note>{words.sameSpot}</Note>}
        {isDupixent(medicine) && <Note>{words.dupixent}</Note>}
        {isDupixent(medicine) && child.ageGroup === "teen" && <Note>{words.dupixentTeen}</Note>}
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  words: { gap: 8 },
  centered: { textAlign: "center" },
});
