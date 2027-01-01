import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { findCheckIn } from "@/domain/check-in";
import { lastSevenDays } from "@/domain/dates";
import type { Meal } from "@/domain/food";
import type { Child, Diary, LocalDate } from "@/domain/types";
import { BigButton, PillButton } from "./buttons";
import { relativeDay } from "./day-names";
import { describeCheckIn } from "./describe-check-in";
import { useFamily } from "./family-context";
import { Line } from "./line";
import { food as words, labels, today as todayWords } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";

const addFood = () => router.push("/meal");

/** What was eaten, on Today. */
export function FoodCard({ child, today }: { child: Child; today: LocalDate }) {
  const { foodOf } = useFamily();
  const added = foodOf(child.id).meals.filter((m) => m.date === today).length;
  return (
    <Line style={styles.card}>
      <View style={styles.grow}>
        <AppText variant="subheading">{words.journalTitle}</AppText>
        <AppText variant="small">{words.addedToday(added)}</AppText>
      </View>
      <PillButton label={words.add} onPress={addFood} />
    </Line>
  );
}

/** The past week's food, newest day first (50, 51). */
export function FoodJournal({ child, today }: { child: Child; today: LocalDate }) {
  const { foodOf, diaryOf } = useFamily();
  const { meals } = foodOf(child.id);
  const diary = diaryOf(child.id);
  const days = lastSevenDays(today)
    .reverse()
    .map((date) => ({ date, eaten: meals.filter((m) => m.date === date) }))
    .filter(({ eaten }) => eaten.length > 0);

  return (
    <>
      <BigButton label={words.add} onPress={addFood} />
      {days.length === 0 && (
        <View style={styles.card}>
          <AppText>{words.empty(child.name)}</AppText>
        </View>
      )}
      {days.map(({ date, eaten }) => (
        <View key={date} style={styles.day}>
          <View style={styles.dayTop}>
            <AppText variant="heading">{relativeDay(date, today)}</AppText>
            {dayLines({ child, diary, date }).map((line) => (
              <AppText key={line} variant="small">
                {line}
              </AppText>
            ))}
          </View>
          {eaten.map((meal) => (
            <MealCard key={meal.id} meal={meal} />
          ))}
        </View>
      ))}
    </>
  );
}

/** How that day went, so it can be read beside the food. */
function dayLines(about: { child: Child; diary: Diary; date: LocalDate }): string[] {
  const { child, diary, date } = about;
  const day = findCheckIn(diary.checkIns, date, "day");
  const evening = findCheckIn(diary.checkIns, date, "evening");
  const lines: string[] = [];
  if (day) lines.push(words.checkIn(describeCheckIn(day, child.ageGroup)));
  if (evening) lines.push(todayWords.evening(describeCheckIn(evening, child.ageGroup)));
  if (lines.length > 0) return lines;

  const off = diary.daysOff.find((d) => d.date === date);
  return [off ? labels.dayOff[off.kind] : words.noCheckIn];
}

function MealCard({ meal }: { meal: Meal }) {
  const title = meal.meal ? labels.meal[meal.meal] : words.title;
  const eaten = [...meal.foods.map((f) => labels.food[f]), meal.other].filter(Boolean).join(", ");
  const has = words.has(meal.groups.map((g) => labels.foodGroupShort[g]).join(", "));
  const spoken = [
    words.changeMeal(title, eaten),
    meal.groups.length > 0 ? has : "",
    meal.firstTime ? words.newFood : "",
  ];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken.filter(Boolean).join(". ")}
      onPress={() => router.push({ pathname: "/meal", params: { id: meal.id } })}
      style={({ pressed }) => [styles.card, styles.meal, pressed && styles.pressed]}
    >
      <View style={styles.mealTop}>
        <AppText variant="small" style={styles.quiet}>
          {title}
        </AppText>
        {meal.firstTime && (
          <View style={styles.tag}>
            <AppText style={styles.tagLabel}>{words.newFood}</AppText>
          </View>
        )}
      </View>
      <AppText style={styles.eaten}>{eaten}</AppText>
      {meal.groups.length > 0 && <AppText variant="small">{has}</AppText>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  grow: { flexGrow: 1, flexShrink: 1 },
  day: { gap: 10 },
  dayTop: { marginHorizontal: 4, marginTop: 4 },
  meal: { gap: 4 },
  mealTop: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  quiet: { color: colors.quiet },
  tag: {
    backgroundColor: colors.picked,
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  tagLabel: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 18 },
  eaten: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 23 },
  pressed: { opacity: 0.75 },
});
