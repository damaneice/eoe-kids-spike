import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AGE_OPTIONS } from "@/domain/age-options";
import { canSave, tidy, withoutSign, withSign } from "@/domain/check-in";
import { toggleChoice } from "@/domain/setup";
import type { CheckIn, Child, LocalDate, Texture, VomitCount } from "@/domain/types";
import { canUndoDayOff } from "@/domain/visits";
import { BigButton, CloseButton, LinkButton } from "@/ui/buttons";
import { useCheckInDraft } from "@/ui/check-in-draft";
import { childLabel, Choices } from "@/ui/choices";
import { monthDay, shortDay } from "@/ui/day-names";
import { Faces } from "@/ui/faces";
import { useFamily } from "@/ui/family-context";
import { MedicineCard } from "@/ui/medicine-cards";
import { Body, Field, Note, Screen, Section, SkyHeader } from "@/ui/screen";
import { checkIn as words, labels, today as todayWords } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";
import { useSay } from "@/ui/toast";
import { useBack } from "@/ui/use-back";
import { useSaveCheckIn } from "@/ui/use-check-in";
import { useSave } from "@/ui/use-save";
import { useToday } from "@/ui/use-today";

/** “Is it stuck right now?” has to be answered, so Back does nothing while it shows. */
const stayPut = () => {};

type Change = (edit: (checkIn: CheckIn) => CheckIn) => void;

interface PartProps {
  child: Child;
  checkIn: CheckIn;
  change: Change;
}

/** Whose words to use for a warning. */
function audience(child: Child, checkIn: CheckIn): "baby" | "parent" | "teen" {
  if (child.ageGroup === "baby") return "baby";
  return checkIn.by;
}

/** Check-in (07 to 15). */
export default function CheckInScreen() {
  const { childList } = useFamily();
  const { draft, change } = useCheckInDraft();
  const [asking, setAsking] = useState(false);
  const saveCheckIn = useSaveCheckIn();
  const today = useToday();
  const save = useSave();
  const say = useSay();

  useBack(asking ? stayPut : null);

  const child = childList.find((c) => c.id === draft?.childId);
  if (!draft || !child) return <Redirect href="/" />;
  const { checkIn } = draft;
  const part = { child, checkIn, change };

  const finish = () => {
    if (!canSave(checkIn)) {
      say(words.pickReminder);
      return;
    }
    void save(async () => router.replace(await saveCheckIn(child.id, checkIn)));
  };
  const itWasStuck = () => {
    setAsking(false);
    change((c) => withSign(c, "stuck"));
  };

  return (
    <Screen
      emergencyFrom="check-in"
      header={<Top {...part} today={today} />}
      action={
        <BigButton
          label={canSave(checkIn) ? words.done : words.pick}
          kind={canSave(checkIn) ? "main" : "notReady"}
          onPress={finish}
        />
      }
      overlay={
        asking && (
          <StuckQuestion
            onYes={() => {
              itWasStuck();
              router.push({ pathname: "/stuck", params: { from: "check-in" } });
            }}
            onNo={itWasStuck}
          />
        )
      }
    >
      <Body>
        <DayOffPart child={child} date={checkIn.date} today={today} />
        {checkIn.level === "refused" && (
          <Note safety>{words.refused[audience(child, checkIn)]}</Note>
        )}
        <Signs {...part} onStuck={() => setAsking(true)} />
        <Section>
          <View>
            <AppText variant="heading">{words.tricks}</AppText>
            <AppText variant="small">{words.tricksIntro}</AppText>
          </View>
          <Choices
            options={[...AGE_OPTIONS[child.ageGroup].tricks, "none"]}
            labels={labels.trick}
            picked={checkIn.tricks}
            onPick={(x) => change((c) => ({ ...c, tricks: toggleChoice(c.tricks, x) }))}
          />
        </Section>
        <Section>
          <AppText variant="heading">
            {child.ageGroup === "baby" ? words.texturesBaby : words.textures}
          </AppText>
          <Choices<Texture>
            options={AGE_OPTIONS[child.ageGroup].textures}
            labels={labels.texture}
            picked={checkIn.textures}
            onPick={(x) =>
              change((c) => ({ ...c, textures: toggleChoice(c.textures, x) as Texture[] }))
            }
          />
          {checkIn.textures.length > 0 && (
            <Field
              label={words.food}
              value={checkIn.food}
              onChange={(food) => change((c) => ({ ...c, food }))}
              box={{ returnKeyType: "done" }}
            />
          )}
        </Section>
        <MedicineCard child={child} date={checkIn.date} />
      </Body>
    </Screen>
  );
}

function Top({ child, checkIn, change, today }: PartProps & { today: LocalDate }) {
  const { date, time, by } = checkIn;
  const when = date === today ? words.when.today : words.when.past;
  const dayTitle = date === today ? `${words.today}, ${monthDay(date)}` : shortDay(date);
  return (
    <SkyHeader>
      <View style={styles.bar}>
        <CloseButton label={words.close} onPress={() => router.back()} />
        <AppText style={styles.dayTitle}>{time === "evening" ? words.evening : dayTitle}</AppText>
        <View style={styles.barEnd} />
      </View>
      {child.ageGroup === "teen" && (
        <View accessibilityLabel={words.whoIsCheckingIn} style={styles.switch}>
          {(["parent", "teen"] as const).map((who) => (
            <Pressable
              key={who}
              accessibilityRole="button"
              accessibilityState={{ selected: by === who }}
              onPress={() => change((c) => ({ ...c, by: who }))}
              style={[styles.side, by === who && styles.sideOn]}
            >
              <AppText style={[styles.sideLabel, by === who && styles.sideLabelOn]}>
                {who === "parent" ? words.parent : childLabel(child)}
              </AppText>
            </Pressable>
          ))}
        </View>
      )}
      <AppText variant="title" style={styles.question}>
        {words.question({
          ageGroup: child.ageGroup,
          name: child.name,
          teen: by === "teen",
          when: time === "evening" ? words.when.evening : when,
        })}
      </AppText>
      <Faces
        ageGroup={child.ageGroup}
        picked={checkIn.level}
        onPick={(level) => change((c) => ({ ...c, level }))}
      />
    </SkyHeader>
  );
}

/** For a day in the past week that has no check-in: mark it as a day off, or undo that. */
function DayOffPart({ child, date, today }: { child: Child; date: LocalDate; today: LocalDate }) {
  const { diaryOf, recordOf, update } = useFamily();
  const save = useSave();
  const { checkIns, daysOff } = diaryOf(child.id);
  if (date === today || checkIns.some((c) => c.date === date)) return null;

  const off = daysOff.find((d) => d.date === date);
  if (!off) {
    return (
      <BigButton
        label={words.wasDayOff}
        kind="outline"
        onPress={() => router.push({ pathname: "/day-off", params: { date } })}
      />
    );
  }
  const undo = () =>
    save(async () => {
      await update((family) => family.undoDayOff(child.id, date));
    });
  return (
    <View>
      <Note>{`${labels.dayOff[off.kind]}. ${todayWords.dayOffNote}`}</Note>
      {canUndoDayOff(off, recordOf(child.id)?.visits ?? []) && (
        <View style={styles.undo}>
          <LinkButton label={todayWords.undo} onPress={() => void undo()} />
        </View>
      )}
    </View>
  );
}

function Signs({ child, checkIn, change, onStuck }: PartProps & { onStuck: () => void }) {
  const { signs, by } = checkIn;
  const pick = (sign: CheckIn["signs"][number]) => {
    if (signs.includes(sign)) {
      change((c) => withoutSign(c, sign));
      return;
    }
    if (sign === "stuck") {
      onStuck();
      return;
    }
    change((c) => withSign(c, sign));
  };

  return (
    <Section>
      <View>
        <AppText variant="heading">{by === "teen" ? words.signsTeen : words.signs}</AppText>
        <AppText variant="small">{words.signsIntro}</AppText>
      </View>
      <Choices
        options={[...AGE_OPTIONS[child.ageGroup].signs, "stuck" as const]}
        labels={labels.sign}
        picked={signs}
        onPick={pick}
      />
      {signs.includes("threw-up") && (
        <View style={styles.howMany}>
          <View style={styles.howManyRow}>
            <AppText style={styles.howManyLabel}>{words.howMany}</AppText>
            <Choices
              options={["1", "2", "3"] as const}
              labels={words.counts}
              picked={[String(checkIn.vomitCount) as "1" | "2" | "3"]}
              onPick={(n) => change((c) => tidy({ ...c, vomitCount: Number(n) as VomitCount }))}
            />
          </View>
          <Note safety>{words.threwUp[audience(child, checkIn)]}</Note>
        </View>
      )}
      {signs.includes("chest-pain") && <Note safety>{words.chestPain}</Note>}
      {signs.includes("stuck") && (
        <BigButton
          label={checkIn.stuck ? words.changeWhatHappened : words.addWhatHappened}
          kind="outline"
          onPress={() => router.push({ pathname: "/what-happened", params: { from: "check-in" } })}
        />
      )}
    </Section>
  );
}

/** “Is it stuck right now?” (13). It has to be answered: there's no other way past it. */
function StuckQuestion({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  return (
    <View accessibilityViewIsModal style={styles.shade}>
      <View style={styles.sheet}>
        <AppText variant="title">{words.stuckNow}</AppText>
        <Pressable
          accessibilityRole="button"
          onPress={onYes}
          style={({ pressed }) => [styles.yes, pressed && styles.pressed]}
        >
          <AppText style={styles.yesLabel}>{words.stuckYes}</AppText>
        </Pressable>
        <BigButton label={words.stuckNo} kind="outline" onPress={onNo} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  barEnd: { width: 38 },
  dayTitle: { fontFamily: fonts.bold, flexShrink: 1, textAlign: "center" },
  switch: { flexDirection: "row", padding: 4, borderRadius: 27, backgroundColor: colors.card },
  side: {
    flex: 1,
    minHeight: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  sideOn: { backgroundColor: colors.ink },
  sideLabel: { fontFamily: fonts.bold, fontSize: 16 },
  sideLabelOn: { color: colors.card },
  question: { marginBottom: 10 },
  undo: { alignItems: "center" },
  howMany: { backgroundColor: colors.card, borderRadius: 20, padding: 14, gap: 10 },
  howManyRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  howManyLabel: { fontFamily: fonts.bold },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(18, 48, 79, 0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 26,
    paddingBottom: 40,
    gap: 12,
  },
  yes: {
    minHeight: 60,
    borderRadius: 30,
    backgroundColor: colors.emergency,
    alignItems: "center",
    justifyContent: "center",
  },
  yesLabel: { color: colors.card, fontFamily: fonts.bold, fontSize: 20, lineHeight: 25 },
  pressed: { opacity: 0.75 },
});
