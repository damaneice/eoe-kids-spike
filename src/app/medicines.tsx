import { Redirect, router } from "expo-router";
import { StyleSheet, View } from "react-native";
import type { Child } from "@/domain/types";
import { BigButton } from "@/ui/buttons";
import { ChildButtons } from "@/ui/choices";
import { useFamily } from "@/ui/family-context";
import { DoseCard, ShotCard } from "@/ui/medicine-cards";
import { Screen, SkyHeader } from "@/ui/screen";
import { common, labels, medicines as words } from "@/ui/strings";
import { Tabs } from "@/ui/tabs";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { useToday } from "@/ui/use-today";

const MEDICINE_CARE = ["acid-reducer", "steroid", "shots"] as const;

function noneYet(child: Child): string {
  const told = MEDICINE_CARE.filter((care) => child.answers.care.includes(care));
  if (told.length === 0) return words.none;
  return words.toldUs(told.map((care) => labels.care[care]).join(", "));
}

/** Medicines (60, 61, 62, 65). Shots come first. */
export default function Medicines() {
  const { child, childList, selectChild, medicinesOf } = useFamily();
  const today = useToday();
  if (!child) return <Redirect href="/" />;

  const records = medicinesOf(child.id);
  const shots = records.filter((r) => r.medicine.kind === "shot");
  const others = records.filter((r) => r.medicine.kind !== "shot");

  return (
    <Screen
      action={<Tabs current="meds" />}
      header={
        <SkyHeader>
          <AppText variant="bigTitle">{words.title}</AppText>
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
        {records.length === 0 && (
          <View style={styles.none}>
            <AppText>{noneYet(child)}</AppText>
          </View>
        )}
        {shots.map((record) => (
          <ShotCard key={record.medicine.id} record={record} today={today} />
        ))}
        {others.map((record) => (
          <DoseCard key={record.medicine.id} record={record} today={today} />
        ))}
        <BigButton label={words.add} onPress={() => router.push("/medicine")} />
        <AppText variant="small" style={styles.foot}>
          {words.neverDose}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 24, gap: 14 },
  none: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  foot: { marginHorizontal: 4 },
});
