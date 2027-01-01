import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { NEW_MEDICINE, startMedicine, type MedicineDraft } from "@/domain/medicine";
import { BigButton, CloseButton, LinkButton } from "@/ui/buttons";
import { useFamily } from "@/ui/family-context";
import { CheckMedicine, FindMedicine, MedicineDetailsForm } from "@/ui/medicine-form";
import { Body, Screen, SkyHeader } from "@/ui/screen";
import { common, medicineExtras, medicineForm as words, profile, shotForm } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { useSay } from "@/ui/toast";
import { useBack } from "@/ui/use-back";
import { useMedicine } from "@/ui/use-medicine";
import { useSave } from "@/ui/use-save";
import { useToday } from "@/ui/use-today";

type Step = "find" | "details" | "check";
const STEP_NUMBER: Record<Step, number> = { find: 1, details: 2, check: 3 };
const STEP_BEFORE: Record<Step, Step | null> = { find: null, details: "find", check: "details" };

/** Add a medicine (68 to 72), or change one with `?id=`. Nothing saves until the last step. */
export default function MedicineScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { child: selected, update } = useFamily();
  const saved = useMedicine(id);
  const child = saved?.child ?? selected;
  const today = useToday();
  const save = useSave();
  const say = useSay();
  const [step, setStep] = useState<Step>(id ? "details" : "find");
  const [draft, setDraft] = useState<MedicineDraft>(saved?.record.medicine ?? NEW_MEDICINE);
  const stepBefore = STEP_BEFORE[step];
  const leaves = !stepBefore || (id && step === "details");
  useBack(leaves ? null : () => setStep(stepBefore));
  if (!child || (id && !saved)) return <Redirect href="/medicines" />;

  const begin = (started: MedicineDraft) => {
    setDraft(started);
    setStep("details");
  };
  const check = () => {
    if (!draft.name.trim()) {
      say(words.search);
      return;
    }
    if (!draft.kind) {
      say(words.pickKind);
      return;
    }
    setStep("check");
  };
  const saveIt = () =>
    save(async () => {
      await update(async (family) => {
        if (id) {
          await family.changeMedicine(id, draft);
          return;
        }
        await family.addMedicine(child.id, draft);
      });
      say(common.saved);
      router.back();
    });
  const remove = () =>
    save(async () => {
      if (!id) return;
      await update((family) => family.removeMedicine(id));
      say(common.removed);
      router.dismissTo("/medicines");
    });
  const askToRemove = () =>
    Alert.alert(medicineExtras.removeTitle(draft.name), medicineExtras.removeWarning, [
      { text: profile.removeCancel, style: "cancel" },
      { text: profile.removeConfirm, style: "destructive", onPress: () => void remove() },
    ]);

  const top = (title: string, intro?: string) => (
    <SkyHeader>
      <View style={styles.bar}>
        <CloseButton label={shotForm.close} onPress={() => router.back()} />
        <AppText variant="strong">{words.step(STEP_NUMBER[step])}</AppText>
      </View>
      <AppText variant="title">{title}</AppText>
      {intro && <AppText>{intro}</AppText>}
    </SkyHeader>
  );

  if (step === "find") {
    return (
      <Screen
        key={step}
        header={top(words.title(child.name))}
        action={<BigButton label={words.cancel} kind="outline" onPress={() => router.back()} />}
      >
        <Body>
          <FindMedicine onFound={(found) => begin(startMedicine(found, today))} />
        </Body>
      </Screen>
    );
  }
  if (step === "details") {
    return (
      <Screen
        key={step}
        header={top(draft.name || words.name, id ? words.changeIntro : words.copy)}
        action={<BigButton label={words.checkIt} onPress={check} />}
      >
        <Body>
          <MedicineDetailsForm
            draft={draft}
            change={(part) => setDraft((now) => ({ ...now, ...part }))}
            today={today}
            withName={!!id}
          />
          {id && (
            <View style={styles.remove}>
              <LinkButton label={words.remove} onPress={askToRemove} />
            </View>
          )}
        </Body>
      </Screen>
    );
  }
  return (
    <Screen
      key={step}
      header={top(words.matches, words.matchesIntro)}
      action={
        <View style={styles.pair}>
          <View style={styles.half}>
            <BigButton label={words.fix} kind="outline" onPress={() => setStep("details")} />
          </View>
          <View style={styles.half}>
            <BigButton label={words.save} onPress={() => void saveIt()} />
          </View>
        </View>
      }
    >
      <Body>
        <CheckMedicine draft={draft} childName={child.name} today={today} />
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  remove: { alignItems: "center" },
  pair: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
});
