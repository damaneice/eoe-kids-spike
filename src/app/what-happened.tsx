import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { AGE_OPTIONS } from "@/domain/age-options";
import { NO_STUCK_DETAILS } from "@/domain/check-in";
import { localDate } from "@/domain/dates";
import { toggleChoice } from "@/domain/setup";
import type { Texture } from "@/domain/types";
import { BigButton, LinkButton, type EmergencyFrom } from "@/ui/buttons";
import { useCheckInDraft } from "@/ui/check-in-draft";
import { Choices, everyLabel, pickOrClear } from "@/ui/choices";
import { useFamily } from "@/ui/family-context";
import { Body, Note, Screen, Section } from "@/ui/screen";
import { afterward, common, labels } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { useSay } from "@/ui/toast";
import { useBack } from "@/ui/use-back";
import { useSave } from "@/ui/use-save";

/**
 * What happened? (24). Everything is optional. From a check-in, the answers go back to it to be
 * saved together. From the red button they're saved here, and Not now records nothing.
 */
export default function WhatHappened() {
  const { from } = useLocalSearchParams<{ from?: EmergencyFrom }>();
  const { draft, change } = useCheckInDraft();
  const { child: selected, childList, update } = useFamily();
  const checkIn = from === "check-in" ? draft : null;
  const child = checkIn ? childList.find((c) => c.id === checkIn.childId) : selected;
  const [details, setDetails] = useState(checkIn?.checkIn.stuck ?? NO_STUCK_DETAILS);
  const save = useSave();
  const say = useSay();
  const notNow = () => {
    if (child) say(afterward.tellDoctorNext(child.name));
    router.back();
  };
  // Leaving always reminds them to tell the doctor.
  useBack(notNow);
  if (!child) return <Redirect href="/" />;

  const record = () =>
    save(async () => {
      if (checkIn) {
        const described = Object.values(details).some((x) => x !== null && x.length > 0);
        change((c) => ({ ...c, stuck: described ? details : null }));
        router.back();
        return;
      }
      const date = localDate(new Date());
      await update((family) => family.recordStuck({ ...details, childId: child.id, date }));
      router.replace({
        pathname: "/finish",
        params: { child: child.id, date, time: "day", newDay: "no" },
      });
    });

  return (
    <Screen
      emergencyFrom={checkIn ? "check-in" : undefined}
      action={<BigButton label={common.save} onPress={() => void record()} />}
    >
      <Body>
        <View>
          <View style={styles.top}>
            <AppText variant="title" style={styles.title}>
              {afterward.title}
            </AppText>
            <LinkButton label={afterward.notNow} onPress={notNow} />
          </View>
          <AppText>{afterward.intro(child.name)}</AppText>
        </View>

        <View style={styles.stillStuck}>
          <AppText variant="strong">{afterward.stillStuck}</AppText>
          <BigButton
            label={afterward.goBack}
            kind="safety"
            onPress={() => router.replace({ pathname: "/stuck", params: from ? { from } : {} })}
          />
        </View>

        <Section>
          <AppText variant="heading">{afterward.ending}</AppText>
          <Choices
            options={everyLabel(labels.stuckEnding)}
            labels={labels.stuckEnding}
            picked={details.ending ? [details.ending] : []}
            onPick={(x) => setDetails({ ...details, ending: pickOrClear(details.ending, x) })}
          />
        </Section>
        <Section>
          <AppText variant="heading">{afterward.duration}</AppText>
          <Choices
            options={everyLabel(labels.stuckDuration)}
            labels={labels.stuckDuration}
            picked={details.duration ? [details.duration] : []}
            onPick={(x) => setDetails({ ...details, duration: pickOrClear(details.duration, x) })}
          />
        </Section>
        <Section>
          <AppText variant="heading">{afterward.food}</AppText>
          <Choices<Texture>
            options={AGE_OPTIONS[child.ageGroup].textures}
            labels={labels.texture}
            picked={details.foods}
            onPick={(x) =>
              setDetails({
                ...details,
                foods: toggleChoice<Texture>(details.foods, x) as Texture[],
              })
            }
          />
        </Section>
        <Section>
          <AppText variant="heading">{afterward.care}</AppText>
          <Choices
            options={everyLabel(labels.stuckCare)}
            labels={labels.stuckCare}
            picked={details.care ? [details.care] : []}
            onPick={(x) => setDetails({ ...details, care: pickOrClear(details.care, x) })}
          />
        </Section>

        <Note>{afterward.tellDoctor}</Note>
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: { flexShrink: 1 },
  stillStuck: {
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.emergency,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
});
