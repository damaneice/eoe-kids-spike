import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  isEohilia,
  KNOWN_MEDICINES,
  toggleTime,
  weekOn,
  type KnownMedicine,
  type MedicineDraft,
  type MedicineKind,
  type ShotReminder,
} from "@/domain/medicine";
import type { LocalDate } from "@/domain/types";
import { Choices, everyLabel, pickOrClear } from "./choices";
import { DateField } from "./date-field";
import { shortDay } from "./day-names";
import { Field, Note, Section } from "./screen";
import { labels, medicineForm as words, shotRows } from "./strings";
import { AppText } from "./text";
import { colors } from "./theme";

type Found = Pick<MedicineDraft, "name" | "kind">;

function typeOf(kind: MedicineKind): string {
  return kind === "everyday" ? words.acidReducer : labels.medicineKind[kind];
}

function matches(medicine: KnownMedicine, search: string): boolean {
  return `${medicine.name} ${typeOf(medicine.kind)}`.toLowerCase().includes(search);
}

interface FindMedicineProps {
  onFound: (found: Found) => void;
}

/** Step 1 (68): find it, or use the name as typed. */
export function FindMedicine({ onFound }: FindMedicineProps) {
  const [typed, setTyped] = useState("");
  const name = typed.trim();
  const search = name.toLowerCase();
  const isKnown = KNOWN_MEDICINES.some((m) => m.name.toLowerCase() === search);
  return (
    <>
      <Field
        label={words.search}
        value={typed}
        onChange={setTyped}
        box={{ autoCorrect: false, autoCapitalize: "words", returnKeyType: "done" }}
      />
      <Section>
        {KNOWN_MEDICINES.filter((m) => matches(m, search)).map((medicine) => (
          <FoundRow
            key={medicine.name}
            title={medicine.name}
            line={typeOf(medicine.kind)}
            onPress={() => onFound(medicine)}
          />
        ))}
        {name !== "" && !isKnown && (
          <FoundRow
            title={name}
            line={words.useTyped}
            onPress={() => onFound({ name, kind: null })}
          />
        )}
      </Section>
    </>
  );
}

interface FoundRowProps {
  title: string;
  line: string;
  onPress: () => void;
}

function FoundRow({ title, line, onPress }: FoundRowProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.found}>
      <AppText variant="subheading" accessibilityRole="none">
        {title}
      </AppText>
      <AppText variant="small">{line}</AppText>
    </Pressable>
  );
}

function Question({ title, intro }: { title: string; intro?: string }) {
  return (
    <View>
      <AppText variant="heading">{title}</AppText>
      {intro && <AppText variant="small">{intro}</AppText>}
    </View>
  );
}

interface DetailsProps {
  draft: MedicineDraft;
  change: (part: Partial<MedicineDraft>) => void;
  today: LocalDate;
}

/** Step 2 (70, 71): copy the details. There's no dose box, on purpose. */
export function MedicineDetailsForm(props: DetailsProps & { withName: boolean }) {
  const { draft, change, withName } = props;
  return (
    <>
      {withName && (
        <Field
          label={words.name}
          value={draft.name}
          onChange={(name) => change({ name })}
          box={{ autoCorrect: false, autoCapitalize: "words", returnKeyType: "done" }}
        />
      )}
      <Section>
        <Question title={words.kind} />
        <Choices
          options={everyLabel(labels.medicineKind)}
          labels={labels.medicineKind}
          picked={draft.kind ? [draft.kind] : []}
          onPick={(kind) => change({ kind })}
        />
      </Section>
      <Section>
        <Field
          label={words.words}
          value={draft.words}
          onChange={(text) => change({ words: text })}
          box={{ multiline: true, autoCorrect: false, spellCheck: false }}
        />
        <AppText variant="small">{words.wordsIntro}</AppText>
      </Section>
      {draft.kind !== null && draft.kind !== "shot" && (
        <Section>
          <Question title={words.times} intro={words.timesIntro} />
          <Choices
            options={["morning", "midday", "evening", "bedtime"] as const}
            labels={labels.slot}
            picked={draft.times}
            onPick={(time) => change({ times: toggleTime(draft.times, time) })}
          />
        </Section>
      )}
      {draft.kind === "steroid" && <SteroidQuestions {...props} />}
      {draft.kind === "shot" && <ShotQuestions {...props} />}
    </>
  );
}

function SteroidQuestions({ draft, change, today }: DetailsProps) {
  return (
    <>
      <Section>
        <Question title={words.form} intro={words.formIntro} />
        <Choices
          options={everyLabel(labels.steroidForm)}
          labels={labels.steroidForm}
          picked={draft.form ? [draft.form] : []}
          onPick={(x) => change({ form: pickOrClear(draft.form, x) })}
        />
      </Section>
      <Section>
        <Question title={words.wait} intro={words.waitIntro} />
        <Choices
          options={["none", "15", "30", "45", "60", "not-sure"] as const}
          labels={labels.wait}
          picked={draft.wait ? [draft.wait] : []}
          onPick={(x) => change({ wait: pickOrClear(draft.wait, x) })}
        />
        {draft.wait === "not-sure" && <Note>{words.waitNotSure}</Note>}
      </Section>
      <Section>
        <Question title={words.afterWait} />
        <Choices
          options={everyLabel(labels.afterWait)}
          labels={labels.afterWait}
          picked={draft.afterWait ? [draft.afterWait] : []}
          onPick={(x) => change({ afterWait: pickOrClear(draft.afterWait, x) })}
        />
      </Section>
      {isEohilia(draft) && (
        <>
          <Note>{words.eohilia}</Note>
          <Field
            label={words.week}
            value={String(weekOn(draft, today) ?? "")}
            onChange={(text) => change(typedWeek(text, today))}
            box={{ keyboardType: "number-pad", maxLength: 2 }}
          />
        </>
      )}
    </>
  );
}

function typedWeek(text: string, today: LocalDate): Partial<MedicineDraft> {
  const week = Number(text.replace(/\D/g, ""));
  return week > 0 ? { week, weekAsOf: today } : { week: null, weekAsOf: null };
}

function ShotQuestions({ draft, change, today }: DetailsProps) {
  const toggleReminder = (x: ShotReminder) =>
    change({
      reminders: everyLabel(labels.shotReminder).filter(
        (r) => draft.reminders.includes(r) !== (r === x),
      ),
    });
  return (
    <>
      <Section>
        <Question title={words.schedule} intro={words.scheduleIntro} />
        <Choices
          options={everyLabel(labels.shotSchedule)}
          labels={labels.shotSchedule}
          picked={draft.schedule ? [draft.schedule] : []}
          onPick={(x) => change({ schedule: pickOrClear(draft.schedule, x) })}
        />
      </Section>
      <DateField
        label={words.nextShot}
        value={draft.nextShot}
        onChange={(nextShot) => change({ nextShot })}
        today={today}
        first={today}
      />
      <Section>
        <Question title={words.fridge} intro={words.fridgeIntro} />
        <Choices
          options={["30", "45", "not-sure"] as const}
          labels={labels.fridgeTime}
          picked={draft.fridgeTime ? [draft.fridgeTime] : []}
          onPick={(x) => change({ fridgeTime: pickOrClear(draft.fridgeTime, x) })}
        />
      </Section>
      <Section>
        <Question title={words.left} />
        <Choices
          options={["0", "1", "2", "3", "4"] as const}
          labels={labels.shotsLeft}
          picked={draft.shotsLeft ? [draft.shotsLeft] : []}
          onPick={(x) => change({ shotsLeft: pickOrClear(draft.shotsLeft, x) })}
        />
      </Section>
      <Section>
        <Question title={words.remind} intro={words.remindIntro} />
        <Choices
          options={everyLabel(labels.shotReminder)}
          labels={labels.shotReminder}
          picked={draft.reminders}
          onPick={toggleReminder}
        />
      </Section>
    </>
  );
}

type Row = [label: string, value: string | null | undefined];

function steroidRows(draft: MedicineDraft, today: LocalDate): Row[] {
  const rows: Row[] = [
    [words.rows.form, draft.form && labels.steroidForm[draft.form]],
    [words.rows.wait, draft.wait && labels.wait[draft.wait]],
    [words.rows.afterWait, draft.afterWait && labels.afterWait[draft.afterWait]],
  ];
  if (!isEohilia(draft)) return rows;
  return [...rows, [shotRows.week, weekOn(draft, today)?.toString()]];
}

function rowsFor(draft: MedicineDraft, today: LocalDate): Row[] {
  const rows: Row[] = [
    [words.rows.name, draft.name.trim()],
    [words.rows.kind, draft.kind && labels.medicineKind[draft.kind]],
    [words.rows.words, draft.words.trim()],
  ];
  if (draft.kind === "shot") {
    return [
      ...rows,
      [shotRows.schedule, draft.schedule && labels.shotSchedule[draft.schedule]],
      [shotRows.nextShot, draft.nextShot && shortDay(draft.nextShot)],
      [shotRows.fridge, draft.fridgeTime && labels.fridgeTime[draft.fridgeTime]],
      [shotRows.left, draft.shotsLeft],
      [
        shotRows.reminders,
        draft.reminders.map((r) => labels.shotReminder[r]).join(", ") || shotRows.off,
      ],
    ];
  }
  rows.push([words.rows.times, draft.times.map((t) => labels.slot[t]).join(", ")]);
  return draft.kind === "steroid" ? [...rows, ...steroidRows(draft, today)] : rows;
}

interface CheckMedicineProps {
  draft: MedicineDraft;
  childName: string;
  today: LocalDate;
}

/** Step 3 (72): every detail read back, to hold against the label before it's saved. */
export function CheckMedicine({ draft, childName, today }: CheckMedicineProps) {
  const rows: Row[] = [[words.rows.child, childName || shotRows.child], ...rowsFor(draft, today)];
  return (
    <View style={styles.rows}>
      {rows.map(([label, value]) => (
        <View key={label} accessible style={styles.row}>
          <AppText variant="small" style={styles.quiet}>
            {label}
          </AppText>
          <AppText variant="subheading" accessibilityRole="none">
            {value || words.notAdded}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  found: {
    minHeight: 58,
    borderWidth: 2,
    borderColor: colors.answerEdge,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    backgroundColor: colors.card,
    justifyContent: "center",
  },
  rows: {
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  row: { borderBottomWidth: 1, borderBottomColor: colors.divider, paddingVertical: 10 },
  quiet: { color: colors.quiet },
});
