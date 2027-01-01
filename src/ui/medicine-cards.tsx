import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import {
  daysBetween,
  firstMedicine,
  isEohilia,
  isGiven,
  slotsOf,
  weekOn,
  type DoseSlot,
  type Medicine,
  type MedicineRecord,
} from "@/domain/medicine";
import { shotStatus, type ShotStatus } from "@/domain/shots";
import type { Child, LocalDate } from "@/domain/types";
import { BigButton, LinkButton, PillButton } from "./buttons";
import { shortDay } from "./day-names";
import { useFamily } from "./family-context";
import { Line } from "./line";
import { labels, medicineForm, medicines as words, shotRows } from "./strings";
import { AppText } from "./text";
import { colors } from "./theme";
import { useSave } from "./use-save";

interface DoseButtonProps {
  record: MedicineRecord;
  date: LocalDate;
  slot: DoseSlot;
}

/** Marks one dose given, or takes it back. Not marked is never shown as a miss. */
function DoseButton({ record, date, slot }: DoseButtonProps) {
  const { update } = useFamily();
  const save = useSave();
  const given = isGiven(record, date, slot);
  const dose = { medicineId: record.medicine.id, date, slot };
  const label = given ? words.given : words.markGiven;

  const toggle = () =>
    save(async () => {
      await update((family) => (given ? family.undoDose(dose) : family.markDose(dose)));
    });
  return (
    <PillButton
      label={label}
      spoken={`${record.medicine.name}, ${labels.slot[slot]}, ${label}`}
      on={given}
      onPress={() => void toggle()}
    />
  );
}

/** The day's first medicine, on Today and in a check-in. Nothing if there isn't one. */
export function MedicineCard({ child, date }: { child: Child; date: LocalDate }) {
  const { medicinesOf } = useFamily();
  const record = firstMedicine(medicinesOf(child.id));
  if (!record) return null;

  const [slot] = slotsOf(record.medicine);
  return (
    <Line style={styles.card}>
      <View style={styles.grow}>
        <AppText variant="subheading">{words.slotTitle(slot)}</AppText>
        <AppText variant="small">{record.medicine.name}</AppText>
      </View>
      <DoseButton record={record} date={date} slot={slot} />
    </Line>
  );
}

const SOON: Partial<Record<ShotStatus, string>> = {
  today: words.cardToday,
  tomorrow: words.cardTomorrow,
  "not-marked": words.cardNotMarked,
};

/** Shots due today or tomorrow, or not marked, on Today. */
export function ShotSoonCards({ child, today }: { child: Child; today: LocalDate }) {
  const { medicinesOf } = useFamily();
  return medicinesOf(child.id)
    .filter((r) => r.medicine.kind === "shot")
    .map(({ medicine }) => {
      const title = SOON[shotStatus(medicine, today)];
      if (!title) return null;
      return (
        <Line key={medicine.id} style={[styles.card, styles.due]}>
          <View style={styles.grow}>
            <AppText variant="subheading">{title}</AppText>
            <AppText variant="small">{medicine.name}</AppText>
          </View>
          <PillButton label={words.open} onPress={() => router.push("/medicines")} />
        </Line>
      );
    });
}

interface CardProps {
  record: MedicineRecord;
  today: LocalDate;
}

function CardTop({ medicine, type }: { medicine: Medicine; type: string }) {
  return (
    <Line>
      <View style={styles.grow}>
        <AppText variant="small" style={styles.quiet}>
          {type}
        </AppText>
        <AppText variant="heading">{medicine.name}</AppText>
      </View>
      <LinkButton
        label={words.change}
        spoken={words.changeNamed(medicine.name)}
        onPress={() => router.push({ pathname: "/medicine", params: { id: medicine.id } })}
      />
    </Line>
  );
}

/** An everyday medicine or a swallowed steroid (60). */
export function DoseCard({ record, today }: CardProps) {
  const { medicine } = record;
  const form = medicine.form && labels.steroidForm[medicine.form].toLowerCase();
  const type = [labels.medicineKind[medicine.kind], form].filter(Boolean).join(", ");
  const week = isEohilia(medicine) ? weekOn(medicine, today) : null;

  return (
    <View style={styles.card}>
      <CardTop medicine={medicine} type={type} />
      {medicine.words !== "" && <AppText>{words.label(medicine.words)}</AppText>}
      {slotsOf(medicine).map((slot) => (
        <Line key={slot} style={styles.slot}>
          <AppText variant="subheading" accessibilityRole="none" style={styles.grow}>
            {labels.slot[slot]}
          </AppText>
          <DoseButton record={record} date={today} slot={slot} />
        </Line>
      ))}
      {medicine.kind === "steroid" && <WaitLines medicine={medicine} />}
      {week !== null && <AppText>{words.week(week)}</AppText>}
    </View>
  );
}

/** The wait the family copied from their instructions. */
function WaitLines({ medicine: { wait, afterWait } }: { medicine: Medicine }) {
  if (wait === "not-sure") return <AppText>{words.askWait}</AppText>;
  const { rows } = medicineForm;
  const after = afterWait === "not-sure" ? null : afterWait;
  return (
    <>
      {wait && <AppText>{words.detail(rows.wait, labels.wait[wait])}</AppText>}
      {after && <AppText>{words.detail(rows.afterWait, labels.afterWait[after])}</AppText>}
    </>
  );
}

/** A shot (62, 65). */
export function ShotCard({ record, today }: CardProps) {
  const { medicine } = record;
  const status = shotStatus(medicine, today);
  const due = status === "today" || status === "not-marked";
  const { shotsLeft } = medicine;

  return (
    <View style={[styles.card, due && styles.due]}>
      <CardTop medicine={medicine} type={words.shotEvery(medicine.schedule)} />
      <AppText variant="cardTitle">{shotTitle(medicine, today)}</AppText>
      <ShotActions medicine={medicine} status={status} />
      <AppText>{shotFacts(record)}</AppText>
      {(shotsLeft === "0" || shotsLeft === "1") && (
        <View style={styles.reorder}>
          <AppText variant="strong">{shotsLeft === "1" ? words.lastOne : words.noneLeft}</AppText>
        </View>
      )}
      {(status === "later" || status === "tomorrow") && (
        <LinkButton label={words.dateChanged} onPress={() => openDate(medicine, "moved")} />
      )}
    </View>
  );
}

function shotTitle(medicine: Medicine, today: LocalDate): string {
  if (medicine.nextShot === null) return words.noDate;
  const days = daysBetween(today, medicine.nextShot);
  const day = shortDay(medicine.nextShot);
  if (days < 0) return words.shotNotMarked(day);
  return days === 0 ? words.shotToday : words.nextShot(day, days);
}

function shotFacts({ medicine, shots }: MedicineRecord): string {
  const last = shots.at(-1);
  const spot = last?.spot ? labels.shotSpot[last.spot].toLowerCase() : "";
  const facts = [last ? words.lastShot(shortDay(last.date), spot) : words.noShots];
  if (medicine.shotsLeft !== null) facts.push(words.leftAtHome(medicine.shotsLeft));
  return facts.join(" ");
}

function openDate(medicine: Medicine, what: "given" | "moved") {
  router.push({ pathname: "/shot-date", params: { id: medicine.id, what } });
}

function ShotActions({ medicine, status }: { medicine: Medicine; status: ShotStatus }) {
  const give = () => router.push({ pathname: "/give-shot", params: { id: medicine.id } });

  if (status === "no-date") {
    return (
      <BigButton label={words.setDate} kind="outline" onPress={() => openDate(medicine, "moved")} />
    );
  }
  if (status === "not-marked") {
    return (
      <View style={styles.actions}>
        <AppText>{words.whatHappened}</AppText>
        <BigButton label={words.onTime} kind="outline" onPress={give} />
        <BigButton label={words.late} kind="outline" onPress={() => openDate(medicine, "given")} />
        <BigButton
          label={words.notYet}
          kind="outline"
          onPress={() => openDate(medicine, "moved")}
        />
      </View>
    );
  }
  if (status !== "today") return null;

  const { fridgeTime } = medicine;
  return (
    <View style={styles.actions}>
      {fridgeTime && fridgeTime !== "not-sure" && (
        <AppText>{words.detail(shotRows.fridge, labels.fridgeTime[fridgeTime])}</AppText>
      )}
      <BigButton label={words.gaveIt} onPress={give} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 15,
    paddingVertical: 13,
    gap: 12,
  },
  due: { borderColor: colors.ink },
  slot: { borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: 12 },
  grow: { flexGrow: 1, flexShrink: 1 },
  quiet: { color: colors.quiet },
  actions: { gap: 10 },
  reorder: {
    backgroundColor: colors.picked,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
