import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import type { DietPhase } from "@/domain/diet";
import type { StepStatus, TimelineStep } from "@/domain/diet-timeline";
import type { FoodGroup } from "@/domain/food";
import { shortDay } from "./day-names";
import { diet as words, labels, visits } from "./strings";
import { TEDDY_FACE } from "./teddy-art";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

/** “Milk and dairy, corn”. Empty if there are none. */
export function foodNames(groups: FoodGroup[], others: string[]): string {
  return [...groups.map((g) => labels.foodGroup[g]), ...others].join(", ");
}

function phaseDates({ starts, ends }: DietPhase): string {
  if (starts && ends) return words.dates(shortDay(starts), shortDay(ends));
  if (starts) return words.noEnd(shortDay(starts));
  return ends ? words.onlyEnd(shortDay(ends)) : words.noDate;
}

function describe(step: TimelineStep) {
  if (step.kind === "visit") {
    const { id, kind, date } = step.visit;
    const open = () => router.push({ pathname: "/visit", params: { id } });
    return { id, title: visits.kind[kind], dates: shortDay(date), notes: "", open };
  }
  const { phase } = step;
  const { id, notes } = phase;
  const title = words.phase(
    phase.kind,
    foodNames(phase.foods, [phase.other.trim()].filter(Boolean)),
  );
  const open = () => router.push({ pathname: "/phase", params: { id } });
  return { id, title, dates: phaseDates(phase), notes, open };
}

/** The plan as a path, in date order (80). Tapping a step changes it. */
export function DietSteps({ steps }: { steps: TimelineStep[] }) {
  return (
    <View>
      {steps.map((step, i) => {
        const { id, title, dates, notes, open } = describe(step);
        return (
          <View key={id} style={styles.step}>
            <View aria-hidden style={styles.rail}>
              {i > 0 && <View style={[styles.path, styles.pathAbove]} />}
              {i < steps.length - 1 && <View style={[styles.path, styles.pathBelow]} />}
              <View style={styles.marker}>
                <Marker status={step.status} />
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={open}
              style={({ pressed }) => [
                styles.card,
                step.status === "now" && styles.cardNow,
                pressed && styles.pressed,
              ]}
            >
              <AppText variant="small" style={styles.status}>
                {words.status[step.status]}
              </AppText>
              <AppText variant="heading" accessibilityRole="none">
                {title}
              </AppText>
              <AppText style={styles.detail}>{dates}</AppText>
              {notes.trim() !== "" && <AppText style={styles.detail}>{notes}</AppText>}
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

/** Its word is on the card too, so the shape isn't the only sign. */
function Marker({ status }: { status: StepStatus }) {
  if (status === "now") return <SvgXml xml={TEDDY_FACE} width={48} height={42} />;
  return (
    <View
      style={[
        styles.dot,
        status === "done" && styles.dotDone,
        status === "later" && styles.dotLater,
      ]}
    />
  );
}

/** How far down the middle of a step's marker is. */
const MARKER_MIDDLE = 37;

const styles = StyleSheet.create({
  step: { flexDirection: "row", gap: 10 },
  rail: { width: 52, alignItems: "center" },
  path: { position: "absolute", width: 18, backgroundColor: colors.path },
  pathAbove: { top: 0, height: MARKER_MIDDLE },
  pathBelow: { top: MARKER_MIDDLE, bottom: 0 },
  marker: { marginTop: 16, height: 42, justifyContent: "center" },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: colors.ink,
    backgroundColor: colors.card,
  },
  dotDone: { backgroundColor: colors.sky },
  dotLater: { borderStyle: "dashed" },
  card: {
    flex: 1,
    marginBottom: 12,
    borderWidth: 3,
    borderColor: colors.card,
    borderRadius: 24,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 3,
  },
  cardNow: { borderColor: colors.ink },
  status: { fontFamily: fonts.semibold, color: colors.quiet },
  detail: { fontSize: 16, lineHeight: 22 },
  pressed: { opacity: 0.75 },
});
