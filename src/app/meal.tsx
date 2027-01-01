import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { lastSevenDays } from "@/domain/dates";
import { foodsOutNow } from "@/domain/diet";
import {
  draftOf,
  FOOD_GROUPS,
  groupsOf,
  hasFood,
  MEAL_OPTIONS,
  newMeal,
  toggleFood,
  toggleGroup,
} from "@/domain/food";
import type { LocalDate } from "@/domain/types";
import { BigButton, CloseButton, LinkButton } from "@/ui/buttons";
import { Choices, pickOrClear } from "@/ui/choices";
import { relativeDay } from "@/ui/day-names";
import { useFamily } from "@/ui/family-context";
import { Body, Field, Note, Screen, Section, SkyHeader } from "@/ui/screen";
import { common, diet, food, labels, mealForm as words } from "@/ui/strings";
import { AppText } from "@/ui/text";
import { colors, fonts } from "@/ui/theme";
import { useSay } from "@/ui/toast";
import { useSave } from "@/ui/use-save";
import { useToday } from "@/ui/use-today";

const FIRST_TIME = { yes: words.firstTime };

/** Add what was eaten (52, 53), or change it with `?id=`. */
export default function MealScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { child: selected, childList, foodOf, recordOf, update } = useFamily();
  const owner = childList.find((c) => foodOf(c.id).meals.some((m) => m.id === id));
  const child = owner ?? selected;
  const saved = child && foodOf(child.id).meals.find((m) => m.id === id);
  const today = useToday();
  const save = useSave();
  const say = useSay();
  const [draft, setDraft] = useState(() => (saved ? draftOf(saved) : newMeal(today)));
  if (!child || (id && !saved)) return <Redirect href="/food" />;

  const ready = hasFood(draft);
  const groups = groupsOf(draft);
  const { meals, foods } = MEAL_OPTIONS[child.ageGroup];
  const planOut = foodsOutNow(recordOf(child.id)?.diet ?? [], today).groups;
  const isOut = groups.find((g) => planOut.includes(g));
  const onList = groups.find((g) => foodOf(child.id).lists.confirmed.includes(g));

  const saveIt = () => {
    if (!ready) {
      say(words.pickReminder);
      return;
    }
    void save(async () => {
      await update((family) =>
        id ? family.changeMeal(id, draft, today) : family.addMeal(child.id, draft, today),
      );
      say(id ? words.changed : words.added);
      router.back();
    });
  };
  const remove = () =>
    save(async () => {
      if (!id) return;
      await update((family) => family.removeMeal(id));
      say(common.removed);
      router.dismissTo("/food");
    });

  return (
    <Screen
      action={
        <BigButton
          label={ready ? common.save : words.pick}
          kind={ready ? "main" : "notReady"}
          onPress={saveIt}
        />
      }
      header={
        <SkyHeader>
          <DayPicker
            date={draft.date}
            today={today}
            onPick={(date) => setDraft((d) => ({ ...d, date }))}
          />
          <AppText variant="title">{words.title(child.name)}</AppText>
          <Choices
            options={withSaved(meals, draft.meal ? [draft.meal] : [])}
            labels={labels.meal}
            picked={draft.meal ? [draft.meal] : []}
            onPick={(meal) => setDraft((d) => ({ ...d, meal: pickOrClear(d.meal, meal) }))}
          />
        </SkyHeader>
      }
    >
      <Body>
        <Section>
          <View>
            <AppText variant="heading">{words.foods}</AppText>
            <AppText variant="small">{words.foodsIntro}</AppText>
          </View>
          <Choices
            options={withSaved(foods, saved?.foods ?? [])}
            labels={labels.food}
            picked={draft.foods}
            onPick={(f) => setDraft((d) => toggleFood(d, f))}
          />
          <Field
            label={words.other}
            value={draft.other}
            onChange={(other) => setDraft((d) => ({ ...d, other }))}
            box={{ maxLength: 60, returnKeyType: "done" }}
          />
        </Section>
        <Section>
          <View>
            <AppText variant="heading">{words.groups}</AppText>
            <AppText variant="small">{words.groupsIntro}</AppText>
          </View>
          <Choices
            options={FOOD_GROUPS}
            labels={labels.foodGroup}
            picked={groups}
            onPick={(g) => setDraft((d) => toggleGroup(d, g))}
          />
          {isOut && <Note>{diet.isOut(labels.foodGroup[isOut], child.name)}</Note>}
          {!isOut && onList && (
            <Note>{food.onDoctorsList(labels.foodGroup[onList], child.name)}</Note>
          )}
        </Section>
        <Section>
          <Choices
            shape="row"
            options={["yes"] as const}
            labels={FIRST_TIME}
            picked={draft.firstTime ? ["yes"] : []}
            onPick={() => setDraft((d) => ({ ...d, firstTime: !d.firstTime }))}
          />
          {draft.firstTime && <Note safety>{words.allergy}</Note>}
        </Section>
        {id && (
          <View style={styles.remove}>
            <LinkButton label={words.remove} onPress={() => void remove()} />
          </View>
        )}
      </Body>
    </Screen>
  );
}

/** Answers saved at a younger age still show, even if they aren't offered anymore. */
function withSaved<T>(offered: T[], picked: T[]): T[] {
  return [...offered, ...picked.filter((x) => !offered.includes(x))];
}

interface DayPickerProps {
  date: LocalDate;
  today: LocalDate;
  onPick: (date: LocalDate) => void;
}

/** The close button, with the day beside it. Any day in the past week can be picked. */
function DayPicker({ date, today, onPick }: DayPickerProps) {
  const [open, setOpen] = useState(false);
  const week = lastSevenDays(today).reverse();
  const names = Object.fromEntries(week.map((d) => [d, relativeDay(d, today)]));
  return (
    <>
      <View style={styles.bar}>
        <CloseButton label={words.close} onPress={() => router.back()} />
        <View style={styles.day}>
          <AppText variant="strong" accessible={false} importantForAccessibility="no">
            {words.day}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${words.day}, ${relativeDay(date, today)}`}
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(!open)}
            style={styles.dayBox}
          >
            <AppText style={styles.dayName}>{relativeDay(date, today)}</AppText>
            <Svg width={16} height={16} viewBox="0 0 24 24">
              <Path
                d={open ? "M4 16 L12 8 L20 16" : "M4 8 L12 16 L20 8"}
                fill="none"
                stroke={colors.ink}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        </View>
      </View>
      {open && (
        <Choices
          options={week}
          labels={names}
          picked={[date]}
          onPick={(d) => {
            onPick(d);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  day: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 },
  dayBox: {
    minHeight: 46,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 23,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
  },
  dayName: { fontFamily: fonts.semibold, flexShrink: 1 },
  remove: { alignItems: "center" },
});
