import { Redirect, router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { foodsOutNow } from "@/domain/diet";
import { dietTimeline } from "@/domain/diet-timeline";
import { BackButton, BigButton, LinkButton } from "@/ui/buttons";
import { ChildButtons } from "@/ui/choices";
import { DietSteps } from "@/ui/diet-steps";
import { useFamily } from "@/ui/family-context";
import { Screen, SkyHeader } from "@/ui/screen";
import { common, diet as words, food } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors } from "@/ui/theme";
import { useToday } from "@/ui/use-today";

/**
 * Diet timeline (80, 81). Foods and dates come only from the care team. Never suggest either, and
 * never count days followed or broken.
 */
export default function DietScreen() {
  const { child, childList, selectChild, recordOf } = useFamily();
  const today = useToday();
  const record = child && recordOf(child.id);
  if (!record) return <Redirect href="/" />;

  const steps = dietTimeline(record, today);
  const out = foodsOutNow(record.diet, today);
  const isOut = out.groups.length > 0 || out.others.length > 0;

  return (
    <Screen
      header={
        <SkyHeader>
          <BackButton onPress={() => router.back()} />
          <AppText variant="title">{words.title}</AppText>
          <AppText>{words.intro}</AppText>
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
        {record.diet.length === 0 && (
          <View style={styles.card}>
            <AppText>{words.empty}</AppText>
          </View>
        )}
        {steps.length > 0 && <DietSteps steps={steps} />}
        {isOut && (
          <View style={styles.card}>
            <AppText variant="subheading">{words.mistake}</AppText>
            <AppText>{words.mistakeText}</AppText>
            <View style={styles.link}>
              <LinkButton label={food.add} onPress={() => router.push("/meal")} />
            </View>
          </View>
        )}
        <View style={styles.pair}>
          <View style={styles.half}>
            <BigButton label={words.addPhase} onPress={() => router.push("/phase")} />
          </View>
          <View style={styles.half}>
            <BigButton
              label={words.addScope}
              kind="outline"
              onPress={() => router.push("/visit")}
            />
          </View>
        </View>
        <View style={[styles.card, styles.worried]}>
          <AppText variant="strong">{words.worried}</AppText>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24, gap: 14 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 4,
  },
  link: { alignItems: "flex-start", marginHorizontal: -4 },
  worried: { borderWidth: 2, borderColor: colors.answerEdge, borderRadius: 18 },
  pair: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  half: { flexGrow: 1, flexBasis: "45%" },
});
