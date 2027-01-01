import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import type { LocalDate } from "@/domain/types";
import { NEW_VISIT, type VisitDraft } from "@/domain/visits";
import { BackButton, BigButton, LinkButton } from "@/ui/buttons";
import { Choices } from "@/ui/choices";
import { DateField } from "@/ui/date-field";
import { useFamily } from "@/ui/family-context";
import { AS_TYPED, Body, Field, Screen, Section, SkyHeader } from "@/ui/screen";
import { common, profile, visitForm as words } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { useSay } from "@/ui/toast";
import { useSave } from "@/ui/use-save";
import { useToday } from "@/ui/use-today";

function title(isSaved: boolean, date: LocalDate | null, today: LocalDate): string {
  if (isSaved) return words.change;
  return date && date < today ? words.addResults : words.add;
}

/**
 * Add a visit (84) or its results (85), or change one with `?id=`. The date decides which boxes
 * show, and a visit today has both. Nothing typed is lost when the date moves.
 */
export default function VisitScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { child, childList, recordOf, update } = useFamily();
  const today = useToday();
  const save = useSave();
  const say = useSay();
  // Kept from when the screen opened, so removing the visit doesn't look like a missing one.
  const [saved] = useState(() =>
    childList.flatMap((c) => recordOf(c.id)?.visits ?? []).find((v) => v.id === id),
  );
  const [draft, setDraft] = useState<VisitDraft>(saved ?? NEW_VISIT);
  if (!child || (id && !saved)) return <Redirect href="/scopes" />;

  const { date } = draft;
  const change = (part: Partial<VisitDraft>) => setDraft((now) => ({ ...now, ...part }));
  const saveIt = () => {
    if (!date) {
      say(words.pickDate);
      return;
    }
    void save(async () => {
      await update((family) =>
        id ? family.changeVisit(id, draft) : family.addVisit(child.id, draft),
      );
      say(common.saved);
      router.back();
    });
  };
  const remove = () =>
    save(async () => {
      if (!id) return;
      await update((family) => family.removeVisit(id));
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
          <AppText variant="title">{title(!!id, date, today)}</AppText>
        </SkyHeader>
      }
      action={<BigButton label={common.save} onPress={saveIt} />}
    >
      <Body>
        <Section>
          <AppText variant="heading">{words.kind}</AppText>
          <Choices
            options={["scope", "stretching", "both"] as const}
            labels={words.kinds}
            picked={[draft.kind]}
            onPick={(kind) => change({ kind })}
          />
        </Section>
        <DateField
          label={words.date}
          value={date}
          onChange={(picked) => change({ date: picked })}
          today={today}
        />
        {(!date || date >= today) && (
          <>
            <Field
              label={words.prep}
              intro={words.prepIntro}
              value={draft.prep}
              onChange={(prep) => change({ prep })}
              box={{ ...AS_TYPED, multiline: true }}
            />
            <Field
              label={words.questions}
              value={draft.questions}
              onChange={(questions) => change({ questions })}
              box={{ ...AS_TYPED, multiline: true }}
            />
          </>
        )}
        {date && date <= today && (
          <>
            <Field
              label={words.report}
              intro={words.reportIntro}
              value={draft.report}
              onChange={(report) => change({ report })}
              box={{ ...AS_TYPED, multiline: true }}
            />
            <Field
              label={words.eosinophils}
              intro={words.eosinophilsIntro}
              value={draft.eosinophils}
              onChange={(eosinophils) => change({ eosinophils })}
              box={{ ...AS_TYPED, returnKeyType: "done" }}
            />
          </>
        )}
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
