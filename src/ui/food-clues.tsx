import { StyleSheet, View } from "react-native";
import { FOOD_GROUPS, type FoodMark } from "@/domain/food";
import { DAYS_FOR_CLUES, foodClues, type FoodClue, type HardDays } from "@/domain/food-clues";
import type { Child } from "@/domain/types";
import { PillButton } from "./buttons";
import { Choices } from "./choices";
import { useFamily } from "./family-context";
import { foodClues as words, labels } from "./strings";
import { AppText } from "./text";
import { colors, fonts } from "./theme";
import { useSave } from "./use-save";

/** Puts a food group on one of the child's lists, or takes it off. */
function useFlipMark(child: Child): (mark: FoodMark) => void {
  const { foodOf, update } = useFamily();
  const save = useSave();
  const { lists } = foodOf(child.id);
  return (mark) => {
    const on = lists[mark.list].includes(mark.group);
    void save(async () => {
      await update((family) =>
        on ? family.unmarkFood(child.id, mark) : family.markFood(child.id, mark),
      );
    });
  };
}

/** Clues, never proof (54, 55). Every one shows its counts. */
export function FoodClueList({ child }: { child: Child }) {
  const { diaryOf, foodOf } = useFamily();
  const { meals, lists } = foodOf(child.id);
  const flip = useFlipMark(child);
  const { checkInDays, comparedDays, clues } = foodClues(diaryOf(child.id).checkIns, meals);
  const ask = clues.filter((c) => c.strength === "ask");
  const rest = clues.filter((c) => c.strength !== "ask");
  const part = { asked: lists.ask, onFlip: ({ group }: FoodClue) => flip({ list: "ask", group }) };

  return (
    <>
      {clues.length === 0 && <Early days={checkInDays} />}
      {ask.length > 0 && (
        <View style={styles.inset}>
          <AppText variant="heading">{words.askTitle}</AppText>
          <AppText variant="small">{words.from(comparedDays)}</AppText>
        </View>
      )}
      {ask.map((clue) => (
        <AskCard key={clue.group} clue={clue} {...part} />
      ))}
      {clues.length > 0 && ask.length === 0 && (
        <View style={[styles.card, styles.gap]}>
          <AppText variant="strong">{words.nothing}</AppText>
          {comparedDays > 0 && <AppText variant="small">{words.from(comparedDays)}</AppText>}
        </View>
      )}
      {rest.length > 0 && (
        <View style={styles.card}>
          <AppText variant="subheading">{words.others}</AppText>
          {rest.map((clue) => (
            <OtherFood key={clue.group} clue={clue} {...part} />
          ))}
        </View>
      )}

      <View style={[styles.card, styles.safety]}>
        <AppText>
          <AppText style={styles.bold}>{words.dontCut}</AppText> {words.dontCutWhy}
        </AppText>
      </View>
      <View style={[styles.card, styles.how]}>
        <AppText variant="cardTitle" style={styles.light}>
          {words.how}
        </AppText>
        {words.howSteps.map((step, i) => (
          <View key={step} accessible style={styles.step}>
            <AppText style={styles.light}>{i + 1}.</AppText>
            <AppText style={[styles.light, styles.grow]}>{step}</AppText>
          </View>
        ))}
      </View>
      <View style={[styles.card, styles.gap]}>
        <View>
          <AppText variant="subheading">{words.confirmed}</AppText>
          <AppText variant="small">{words.confirmedIntro}</AppText>
        </View>
        <Choices
          options={FOOD_GROUPS}
          labels={labels.foodGroup}
          picked={lists.confirmed}
          onPick={(group) => flip({ list: "confirmed", group })}
        />
      </View>
    </>
  );
}

function Early({ days }: { days: number }) {
  return (
    <View style={[styles.card, styles.gap]}>
      <AppText variant="cardTitle">{days > 0 ? words.closer : words.start}</AppText>
      <View accessible accessibilityRole="image" accessibilityLabel={words.progress(days)}>
        <Bar part={days} of={DAYS_FOR_CLUES} color={colors.picked} />
      </View>
      <AppText>
        <AppText style={styles.bold}>{words.progress(days)}.</AppText> {words.why}
      </AppText>
    </View>
  );
}

function Bar({ part, of, color }: { part: number; of: number; color: string }) {
  return (
    <View aria-hidden style={styles.bar}>
      <View style={[styles.fill, { width: `${(part / of) * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

interface ClueProps {
  clue: FoodClue;
  asked: FoodClue["group"][];
  onFlip: (clue: FoodClue) => void;
}

function AskCard({ clue, asked, onFlip }: ClueProps) {
  const name = labels.foodGroup[clue.group];
  const on = asked.includes(clue.group);
  const label = on ? words.onList : words.addToList;
  return (
    <View style={[styles.card, styles.ask]}>
      <AppText variant="cardTitle">{name}</AppText>
      <Counts lead={words.withIt} counts={clue.withIt} color={colors.food} />
      <Counts lead={words.withoutIt} counts={clue.withoutIt} color={colors.chevron} />
      <AppText>{words.notProof}</AppText>
      <PillButton label={label} spoken={`${name}, ${label}`} on={on} onPress={() => onFlip(clue)} />
    </View>
  );
}

function Counts({ lead, counts, color }: { lead: string; counts: HardDays; color: string }) {
  return (
    <View style={styles.counts}>
      <AppText>
        <AppText style={styles.bold}>{lead}</AppText> {words.hardDays(counts.hard, counts.days)}
      </AppText>
      <Bar part={counts.hard} of={counts.days} color={color} />
    </View>
  );
}

function OtherFood({ clue, asked, onFlip }: ClueProps) {
  const name = labels.foodGroup[clue.group];
  const { withIt, withoutIt } = clue;
  return (
    <View style={styles.other}>
      <AppText style={styles.bold}>{name}</AppText>
      <AppText variant="small">
        {clue.strength === "not-enough"
          ? words.notEnough(withIt.days)
          : words.noDifference(withIt, withoutIt)}
      </AppText>
      {/* It stood out once and was put on the list. It stays there until the family takes it off. */}
      {asked.includes(clue.group) && (
        <View style={styles.stillAsked}>
          <PillButton
            label={words.onList}
            spoken={`${name}, ${words.onList}`}
            on
            onPress={() => onFlip(clue)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  gap: { gap: 12 },
  inset: { marginHorizontal: 4 },
  ask: { borderWidth: 3, borderColor: colors.ink, gap: 12 },
  safety: { borderWidth: 2, borderColor: colors.emergency },
  how: { backgroundColor: colors.ink, gap: 8 },
  light: { color: colors.card },
  step: { flexDirection: "row", gap: 8 },
  grow: { flex: 1 },
  bold: { fontFamily: fonts.bold },
  counts: { gap: 6 },
  bar: { height: 12, borderRadius: 6, backgroundColor: colors.divider, overflow: "hidden" },
  fill: { height: 12, borderRadius: 6 },
  other: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    marginTop: 10,
    paddingTop: 10,
    gap: 2,
  },
  stillAsked: { flexDirection: "row", marginTop: 6 },
});
