import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { withSign } from "@/domain/check-in";
import { dialable } from "@/domain/plan";
import type { DoctorPlan } from "@/domain/types";
import { BigButton, type EmergencyFrom } from "@/ui/buttons";
import { call } from "@/ui/call";
import { useCheckInDraft } from "@/ui/check-in-draft";
import { ChildButtons } from "@/ui/choices";
import { EmergencySteps } from "@/ui/emergency-steps";
import { useFamily } from "@/ui/family-context";
import { afterward, emergency } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";
import { useSay } from "@/ui/toast";

/** Choking or food stuck (20 to 23). */
export default function Stuck() {
  const { from } = useLocalSearchParams<{ from?: EmergencyFrom }>();
  const duringSetup = from === "setup";
  const { change } = useCheckInDraft();
  const { child } = useFamily();
  const say = useSay();

  const over = () => {
    if (from === "check-in") {
      change((c) => withSign(c, "stuck"));
      router.replace({ pathname: "/what-happened", params: { from } });
      return;
    }
    if (!duringSetup && child) {
      router.replace("/what-happened");
      return;
    }
    say(duringSetup ? emergency.overDuringSetup : afterward.tellDoctor);
    router.back();
  };

  return (
    <EmergencySteps onClose={() => router.back()} teen={!duringSetup && child?.ageGroup === "teen"}>
      <View style={styles.plan}>
        {duringSetup ? <NoPlan heading={emergency.planHeadingDuringSetup} /> : <ChildPlan />}
      </View>
      <BigButton label={emergency.over} kind="outline" onPress={over} />
    </EmergencySteps>
  );
}

function NoPlan({ heading }: { heading: string }) {
  return (
    <>
      <AppText variant="subheading">{heading}</AppText>
      <AppText>{emergency.noPlan}</AppText>
    </>
  );
}

function ChildPlan() {
  const { status, child, childList, selectChild } = useFamily();
  if (status === "loading") return null;
  if (status === "failed") return <AppText>{emergency.planUnavailable}</AppText>;
  if (!child) return <NoPlan heading={emergency.planHeadingDuringSetup} />;

  const heading = emergency.planHeading(child.name);
  return (
    <>
      <ChildButtons
        childList={childList}
        selectedId={child.id}
        onSelect={selectChild}
        label={emergency.whosePlan}
      />
      {!child.plan && <NoPlan heading={heading} />}
      {child.plan && <Plan heading={heading} plan={child.plan} />}
    </>
  );
}

function Plan({ heading, plan }: { heading: string; plan: DoctorPlan }) {
  return (
    <>
      <AppText variant="subheading">{heading}</AppText>
      {plan.words.trim() !== "" && <AppText style={styles.words}>“{plan.words}”</AppText>}
      {plan.phone.trim() !== "" && <CallDoctor plan={plan} />}
    </>
  );
}

function CallDoctor({ plan }: { plan: DoctorPlan }) {
  const number = dialable(plan.phone);
  const label = `${emergency.callDoctor(plan.doctor.trim())}\n${plan.phone}`;
  // Not clearly one phone number: show what was typed instead of dialing a guess.
  if (!number) return <AppText variant="strong">{label}</AppText>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => void call(number, plan.phone)}
      style={({ pressed }) => [styles.call, pressed && styles.pressed]}
    >
      <AppText style={styles.callLabel}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plan: { borderRadius: 24, backgroundColor: colors.page, padding: 18, gap: 10 },
  words: { fontSize: 18, lineHeight: 25 },
  call: {
    minHeight: 54,
    borderRadius: 27,
    backgroundColor: colors.ink,
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  callLabel: {
    color: colors.card,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 22,
    textAlign: "center",
  },
  pressed: { opacity: 0.75 },
});
