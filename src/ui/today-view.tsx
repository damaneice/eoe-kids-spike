import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { findCheckIn, sameAs, wasStuckOn } from "@/domain/check-in";
import { addDays } from "@/domain/dates";
import { streakOf, type Streak } from "@/domain/streak";
import type { CheckIn, Child, LocalDate } from "@/domain/types";
import { canUndoDayOff } from "@/domain/visits";
import { LinkButton } from "./buttons";
import { childLabel } from "./choices";
import { longDay } from "./day-names";
import { DayStrip } from "./day-strip";
import { describeCheckIn } from "./describe-check-in";
import { Faces } from "./faces";
import { useFamily } from "./family-context";
import { FoodCard } from "./food-journal";
import { LessonCard } from "./lesson-card";
import { MedicineCard, ShotSoonCards } from "./medicine-cards";
import { Screen, SkyHeader } from "./screen";
import { checkIn as checkInWords, labels, today as words } from "./strings";
import { Tabs } from "./tabs";
import { AppText } from "./text";
import { colors, fonts } from "./theme";
import { useOpenCheckIn, useSaveCheckIn } from "./use-check-in";
import { useSave } from "./use-save";
import { useToday } from "./use-today";
import { VisitSoonCards } from "./visit-cards";

/** Today (01 to 05, and 44). */
export function TodayView({ child }: { child: Child }) {
  const { diaryOf } = useFamily();
  const today = useToday();
  const openCheckIn = useOpenCheckIn(child);
  const diary = diaryOf(child.id);
  const streak = streakOf(diary, today);
  const checkedIn = findCheckIn(diary.checkIns, today, "day");

  return (
    <Screen action={<Tabs current="today" />} header={<TodayHeader child={child} today={today} />}>
      <View style={styles.cards}>
        <View style={styles.strip}>
          <DayStrip streak={streak} today={today} onOpen={(date) => openCheckIn({ date })} />
          {/* Never streak talk right after food was stuck. */}
          {!wasStuckOn(diary.checkIns, today) && (
            <View style={styles.streakInset}>
              <StreakLine streak={streak} />
            </View>
          )}
        </View>
        <View style={styles.main}>
          {checkedIn && <CheckedIn child={child} today={today} checkIn={checkedIn} />}
          {!checkedIn && <NotYet child={child} today={today} />}
        </View>
        <VisitSoonCards child={child} today={today} />
        <ShotSoonCards child={child} today={today} />
        <FoodCard child={child} today={today} />
        <MedicineCard child={child} date={today} />
        <LessonCard />
      </View>
    </Screen>
  );
}

function TodayHeader({ child, today }: { child: Child; today: LocalDate }) {
  const { childList, selectChild } = useFamily();
  return (
    <View style={styles.header}>
      <PathArt />
      <SkyHeader clear>
        <AppText variant="bigTitle">{words.hello}</AppText>
        <AppText variant="strong">{longDay(today)}</AppText>
        <View accessibilityLabel={words.chooseChild} style={styles.children}>
          {childList.map((c) => {
            const on = c.id === child.id;
            const ink = on ? styles.lightInk : null;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => selectChild(c.id)}
                style={[styles.child, on && styles.childOn]}
              >
                <AppText style={[styles.childName, ink]}>{childLabel(c)}</AppText>
                {c.name !== "" && (
                  <AppText style={[styles.childAge, ink]}>{labels.ageShort[c.ageGroup]}</AppText>
                )}
              </Pressable>
            );
          })}
        </View>
        <View style={styles.overlap} />
      </SkyHeader>
    </View>
  );
}

export function StreakLine({ streak }: { streak: Streak }) {
  const lead = streakLead(streak);
  return (
    <AppText style={styles.streak}>
      {lead !== "" && <AppText style={styles.streakLead}>{lead} </AppText>}
      {streak.restDays > 0 ? words.restSaved(streak.restDays) : words.earnRest}
    </AppText>
  );
}

/** Says nothing about a streak that ended. What to say then is still the owner's decision. */
function streakLead(streak: Streak): string {
  if (streak.total === 0) return words.firstDay;
  if (streak.length === 0) return "";
  return words.streak(streak.length);
}

function NotYet({ child, today }: { child: Child; today: LocalDate }) {
  const { diaryOf, recordOf, update } = useFamily();
  const openCheckIn = useOpenCheckIn(child);
  const saveCheckIn = useSaveCheckIn();
  const save = useSave();
  const diary = diaryOf(child.id);
  const yesterday = findCheckIn(diary.checkIns, addDays(today, -1), "day");
  const off = diary.daysOff.find((d) => d.date === today);
  const canUndo = off && canUndoDayOff(off, recordOf(child.id)?.visits ?? []);

  const saveSame = (before: CheckIn) =>
    save(async () => router.push(await saveCheckIn(child.id, sameAs(before, today))));
  const undo = () =>
    save(async () => {
      await update((family) => family.undoDayOff(child.id, today));
    });

  return (
    <>
      <AppText variant="cardTitle">
        {checkInWords.question({
          ageGroup: child.ageGroup,
          name: child.name,
          teen: false,
          when: checkInWords.when.today,
        })}
      </AppText>
      <Faces
        ageGroup={child.ageGroup}
        picked={null}
        onPick={(level) => openCheckIn({ date: today, level })}
      />
      {yesterday?.level && (
        <Pressable
          accessibilityRole="button"
          onPress={() => void saveSame(yesterday)}
          style={({ pressed }) => [styles.soft, pressed && styles.pressed]}
        >
          <AppText style={styles.softLabel}>{words.same}</AppText>
          <AppText variant="small" style={styles.centered}>
            {describeCheckIn(sameAs(yesterday, today), child.ageGroup)}
          </AppText>
        </Pressable>
      )}
      {!off && (
        <View style={styles.link}>
          <LinkButton
            label={words.askDayOff}
            onPress={() => router.push({ pathname: "/day-off", params: { date: today } })}
          />
        </View>
      )}
      {off && (
        <>
          <View style={styles.offNote}>
            <AppText>
              <AppText style={styles.streakLead}>{labels.dayOff[off.kind]}.</AppText>{" "}
              {words.dayOffNote}
            </AppText>
          </View>
          {canUndo && (
            <View style={styles.link}>
              <LinkButton label={words.undo} onPress={() => void undo()} />
            </View>
          )}
        </>
      )}
    </>
  );
}

interface CheckedInProps {
  child: Child;
  today: LocalDate;
  checkIn: CheckIn;
}

function CheckedIn({ child, today, checkIn }: CheckedInProps) {
  const { diaryOf } = useFamily();
  const openCheckIn = useOpenCheckIn(child);
  const evening = findCheckIn(diaryOf(child.id).checkIns, today, "evening");
  const summary = (c: CheckIn) => {
    const what = describeCheckIn(c, child.ageGroup);
    return c.by === "teen" ? `${what}. ${words.teenCheckedIn(child.name)}` : what;
  };

  return (
    <>
      <View style={styles.saved}>
        <AppText variant="cardTitle">{words.checkedIn}</AppText>
        <AppText>{summary(checkIn)}</AppText>
        {evening && <AppText>{words.evening(summary(evening))}</AppText>}
      </View>
      <View style={styles.pair}>
        <SoftButton label={words.change} onPress={() => openCheckIn({ date: today })} />
        <SoftButton
          label={evening ? words.changeEvening : words.addEvening}
          onPress={() => openCheckIn({ date: today, time: "evening" })}
        />
      </View>
    </>
  );
}

function SoftButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.soft, styles.half, pressed && styles.pressed]}
    >
      <AppText style={styles.softLabel}>{label}</AppText>
    </Pressable>
  );
}

/** Food on its way down the path. Decoration only. */
function PathArt() {
  return (
    <View accessible={false} aria-hidden pointerEvents="none" style={styles.path}>
      <Svg width={190} height={190} viewBox="0 0 190 190">
        <Path
          d="M70 -20 C60 50 170 50 140 105 C120 140 80 140 90 210"
          fill="none"
          stroke={colors.path}
          strokeWidth={46}
          strokeLinecap="round"
        />
        <Path
          d="M70 -20 C62 40 128 48 142 78"
          fill="none"
          stroke={colors.ink}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="1 11"
        />
        <Circle cx={140} cy={100} r={18} fill={colors.food} />
        <Circle cx={134} cy={98} r={2.6} fill={colors.ink} />
        <Circle cx={146} cy={98} r={2.6} fill={colors.ink} />
        <Path
          d="M135 105 Q140 110 145 105"
          fill="none"
          stroke={colors.ink}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.sky, overflow: "hidden" },
  path: { position: "absolute", right: -6, top: -30 },
  children: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6, marginHorizontal: -4 },
  child: {
    flexGrow: 1,
    minWidth: 76,
    minHeight: 54,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 18,
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: colors.sky,
    alignItems: "center",
    justifyContent: "center",
  },
  childOn: { backgroundColor: colors.ink },
  childName: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 20 },
  childAge: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 17 },
  lightInk: { color: colors.card },
  overlap: { height: 30 },
  cards: { marginTop: -44, paddingHorizontal: 16, paddingBottom: 20, gap: 14 },
  strip: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 10,
    paddingVertical: 14,
    gap: 8,
  },
  streak: { fontSize: 15, lineHeight: 20 },
  streakInset: { marginHorizontal: 6 },
  streakLead: { fontFamily: fonts.bold },
  main: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingTop: 18,
    paddingBottom: 14,
    gap: 14,
  },
  soft: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: colors.page,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  softLabel: { fontFamily: fonts.bold, textAlign: "center" },
  centered: { textAlign: "center" },
  pair: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  half: { flexGrow: 1, minWidth: "40%" },
  saved: { marginHorizontal: 4, gap: 4 },
  offNote: { backgroundColor: colors.page, borderRadius: 18, padding: 14 },
  link: { alignItems: "center" },
  pressed: { opacity: 0.75 },
});
