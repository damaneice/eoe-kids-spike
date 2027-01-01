import { Redirect, router } from "expo-router";
import { useState } from "react";
import type { Child, DoctorPlan } from "@/domain/types";
import { BackButton, BigButton } from "@/ui/buttons";
import { useFamily } from "@/ui/family-context";
import { AS_TYPED, Body, Field, Note, Screen, SkyHeader } from "@/ui/screen";
import { planForm } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { useSay } from "@/ui/toast";
import { useSave } from "@/ui/use-save";
import { useStuckToday } from "@/ui/use-stuck-today";

const NO_PLAN: DoctorPlan = { words: "", doctor: "", phone: "" };

export default function PlanRoute() {
  const { child } = useFamily();
  if (!child) return <Redirect href="/" />;
  // The emergency screen can switch children. The key keeps one child's draft off another's plan.
  return <PlanForm key={child.id} child={child} />;
}

/** Food-stuck plan (25). */
function PlanForm({ child }: { child: Child }) {
  const { update, recordOf } = useFamily();
  const stuckToday = useStuckToday();
  const [plan, setPlan] = useState(child.plan ?? NO_PLAN);
  const save = useSave();
  const say = useSay();

  const savePlan = () =>
    save(async () => {
      const isNewBadge = !recordOf(child.id)?.badges.plan;
      const result = await update((family) => family.savePlan(child.id, plan));
      const saved = isNewBadge && !stuckToday ? planForm.savedNewBadge : planForm.saved;
      say(result === "saved" ? saved : planForm.savedEmpty);
      router.back();
    });

  return (
    <Screen
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{planForm.title(child.name)}</AppText>
          <AppText>{planForm.intro}</AppText>
        </SkyHeader>
      }
      action={<BigButton label={planForm.save} onPress={() => void savePlan()} />}
    >
      <Body>
        <Field
          label={planForm.words}
          value={plan.words}
          onChange={(words) => setPlan({ ...plan, words })}
          box={{ ...AS_TYPED, multiline: true }}
        />
        <Field
          label={planForm.doctor}
          value={plan.doctor}
          onChange={(doctor) => setPlan({ ...plan, doctor })}
          box={{ ...AS_TYPED, autoCapitalize: "words" }}
        />
        <Field
          label={planForm.phone}
          value={plan.phone}
          onChange={(phone) => setPlan({ ...plan, phone })}
          box={{ ...AS_TYPED, keyboardType: "numbers-and-punctuation" }}
        />
        <Note>{planForm.noPlanYet}</Note>
      </Body>
    </Screen>
  );
}
