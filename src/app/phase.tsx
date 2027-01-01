import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { NEW_PHASE, phaseProblem, type DietPhaseDetails, type PhaseProblem } from "@/domain/diet";
import { FOOD_GROUPS } from "@/domain/food";
import { BackButton, BigButton, LinkButton } from "@/ui/buttons";
import { Choices } from "@/ui/choices";
import { DateField } from "@/ui/date-field";
import { useFamily } from "@/ui/family-context";
import { AS_TYPED, Body, Field, Screen, Section, SkyHeader } from "@/ui/screen";
import { common, diet, labels, phaseForm as words, profile } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { useSay } from "@/ui/toast";
import { useSave } from "@/ui/use-save";
import { useToday } from "@/ui/use-today";

const PROBLEM_WORDS: Record<PhaseProblem, string> = {
  "no-food": words.pickFood,
  "ends-before-start": words.backward,
};

/** Add a phase (82), or change one with `?id=`. Never fill in a food or a date here. */
export default function PhaseScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { child, childList, recordOf, update } = useFamily();
  const today = useToday();
  const save = useSave();
  const say = useSay();
  // Kept from when the screen opened, so removing the phase doesn't look like a missing one.
  const [saved] = useState(() =>
    childList.flatMap((c) => recordOf(c.id)?.diet ?? []).find((p) => p.id === id),
  );
  const [draft, setDraft] = useState<DietPhaseDetails>(saved ?? NEW_PHASE);
  if (!child || (id && !saved)) return <Redirect href="/diet" />;

  const change = (part: Partial<DietPhaseDetails>) => setDraft((now) => ({ ...now, ...part }));
  const saveIt = () => {
    const problem = phaseProblem(draft);
    if (problem) {
      say(PROBLEM_WORDS[problem]);
      return;
    }
    void save(async () => {
      await update((family) =>
        id ? family.changePhase(id, draft) : family.addPhase(child.id, draft),
      );
      say(common.saved);
      router.back();
    });
  };
  const remove = () =>
    save(async () => {
      if (!id) return;
      await update((family) => family.removePhase(id));
      say(common.removed);
      router.back();
    });
  const askToRemove = () =>
    Alert.alert(words.removeTitle, words.removeWarning, [
      { text: profile.removeCancel, style: "cancel" },
      { text: profile.removeConfirm, style: "destructive", onPress: () => void remove() },
    ]);

  return (
    <Screen
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{id ? words.change : words.add}</AppText>
          <AppText>{words.intro}</AppText>
        </SkyHeader>
      }
      action={<BigButton label={common.save} onPress={saveIt} />}
    >
      <Body>
        <Section>
          <AppText variant="heading">{words.kind}</AppText>
          <Choices
            options={["out", "back-in"] as const}
            labels={diet.kind}
            picked={[draft.kind]}
            onPick={(kind) => change({ kind })}
          />
        </Section>
        <Section>
          <AppText variant="heading">{words.foods}</AppText>
          <Choices
            options={FOOD_GROUPS}
            labels={labels.foodGroup}
            picked={draft.foods}
            onPick={(food) =>
              change({
                foods: FOOD_GROUPS.filter((g) => draft.foods.includes(g) !== (g === food)),
              })
            }
          />
          <Field
            label={words.other}
            value={draft.other}
            onChange={(other) => change({ other })}
            box={{ ...AS_TYPED, maxLength: 60, returnKeyType: "done" }}
          />
        </Section>
        <Section>
          <DateField
            label={words.starts}
            value={draft.starts}
            onChange={(starts) => change({ starts })}
            today={today}
          />
          <DateField
            label={words.ends}
            value={draft.ends}
            onChange={(ends) => change({ ends })}
            today={draft.starts ?? today}
          />
          <AppText variant="small">{words.blankOk}</AppText>
        </Section>
        <Field
          label={words.notes}
          intro={words.notesIntro}
          value={draft.notes}
          onChange={(notes) => change({ notes })}
          box={{ ...AS_TYPED, multiline: true }}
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

const styles = StyleSheet.create({ remove: { alignItems: "center" } });
