import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { findCheckIn, isHard } from "@/domain/check-in";
import { finishMessage } from "@/domain/finish-message";
import { earnsDaysOfNotesBadge, streakOf } from "@/domain/streak";
import type { CheckIn, LocalDate, TimeOfDay } from "@/domain/types";
import { BigButton } from "@/ui/buttons";
import { useFamily } from "@/ui/family-context";
import { finishWords } from "@/ui/finish-words";
import { Body, Screen } from "@/ui/screen";
import { finish } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";
import { StreakLine } from "@/ui/today-view";
import { useToday } from "@/ui/use-today";

function title(checkIn: CheckIn, today: LocalDate): string {
  if (isHard(checkIn)) return finish.hard;
  if (checkIn.time === "evening") return finish.evening;
  return checkIn.date === today ? finish.today : finish.past;
}

type Params = { child: string; date: string; time: TimeOfDay; newDay: string };

/** Finished (16 to 18). After food was stuck it's plain: no picture, streak or badge. */
export default function Finish() {
  const params = useLocalSearchParams<Params>();
  const { childList, diaryOf } = useFamily();
  const today = useToday();
  const child = childList.find((c) => c.id === params.child);
  if (!child) return <Redirect href="/" />;

  const diary = diaryOf(child.id);
  const saved = findCheckIn(diary.checkIns, params.date, params.time);
  if (!saved) return <Redirect href="/" />;

  const message = finishMessage(saved, diary.checkIns, today);
  const { heading, text } = finishWords(message, saved.by, child.name);
  const plain = message.kind === "stuck";
  const streak = streakOf(diary, today);
  const newBadge = !plain && params.newDay === "yes" && earnsDaysOfNotesBadge(streak.total);

  return (
    <Screen
      background={plain ? colors.page : colors.sky}
      action={<BigButton label={finish.back} onPress={() => router.dismissTo("/")} />}
    >
      <Body>
        {!plain && <DoneArt smiling={!isHard(saved)} />}
        <AppText variant="bigTitle">{plain ? finish.stuck : title(saved, today)}</AppText>
        {!plain && <StreakLine streak={streak} />}
        {newBadge && <Badge days={streak.total} />}
        <View style={styles.card}>
          <AppText variant="strong" accessibilityRole="header" style={styles.quiet}>
            {heading}
          </AppText>
          <AppText style={styles.text}>{text}</AppText>
        </View>
      </Body>
    </Screen>
  );
}

function Badge({ days }: { days: number }) {
  return (
    <View accessible style={[styles.card, styles.badge]}>
      <View style={styles.patch}>
        <View style={styles.stitches}>
          <AppText maxFontSizeMultiplier={1} style={styles.patchNumber}>
            {days}
          </AppText>
        </View>
      </View>
      <View style={styles.badgeText}>
        <AppText variant="strong" style={styles.quiet}>
          {finish.newBadge}
        </AppText>
        <AppText variant="heading" accessibilityRole="none">
          {finish.daysOfNotes(days)}
        </AppText>
      </View>
    </View>
  );
}

function DoneArt({ smiling }: { smiling: boolean }) {
  return (
    <View aria-hidden style={styles.art}>
      <Svg width={150} height={150} viewBox="0 0 170 170">
        <Path
          d="M40 -10 C30 50 130 40 112 92 C102 122 70 130 74 180"
          fill="none"
          stroke={colors.path}
          strokeWidth={50}
          strokeLinecap="round"
        />
        <Circle cx={86} cy={92} r={46} fill={colors.ink} />
        <Path
          d="M64 94 L80 110 L110 76"
          fill="none"
          stroke={colors.picked}
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={136} cy={134} r={16} fill={colors.food} />
        <Circle cx={131} cy={132} r={2.4} fill={colors.ink} />
        <Circle cx={141} cy={132} r={2.4} fill={colors.ink} />
        {smiling && (
          <Path
            d="M132 138 Q136 142 140 138"
            fill="none"
            stroke={colors.ink}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  art: { alignItems: "center" },
  card: { backgroundColor: colors.card, borderRadius: 24, padding: 18, gap: 4 },
  quiet: { color: colors.quiet, fontSize: 16 },
  text: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26 },
  badge: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14 },
  badgeText: { flex: 1 },
  patch: { width: 78, height: 78, padding: 5, borderRadius: 39, backgroundColor: colors.picked },
  stitches: {
    flex: 1,
    borderWidth: 2.5,
    borderStyle: "dashed",
    borderColor: colors.ink,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  patchNumber: { fontFamily: fonts.heading, fontSize: 25, lineHeight: 30 },
});
