import { randomUUID } from "expo-crypto";
import { openDatabaseAsync } from "expo-sqlite";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { AppState } from "react-native";
import { migrate } from "@/data/migrations";
import type { FoodRecord } from "@/domain/food";
import { startingSettings } from "@/domain/reminders";
import type { MedicineRecord } from "@/domain/medicine";
import type { Child, Diary } from "@/domain/types";
import { createFamily, type ChildRecord, type Family, type SharedRecord } from "@/family";

type Status = "loading" | "ready" | "failed";

interface FamilyContextValue {
  status: Status;
  childList: Child[];
  /** Whose information is showing. Undefined until a child is set up. */
  child: Child | undefined;
  /** What’s written down about a child’s days. Empty for a child that isn’t there. */
  diaryOf: (childId: string) => Diary;
  medicinesOf: (childId: string) => MedicineRecord[];
  foodOf: (childId: string) => FoodRecord;
  /** Everything written down about every child. */
  records: ChildRecord[];
  /** Lessons read and reminder settings, which belong to the whole family. */
  shared: SharedRecord;
  /** Everything written down about a child. Undefined for a child that isn’t there. */
  recordOf: (childId: string) => ChildRecord | undefined;
  selectChild: (id: string) => void;
  /** Makes a change, then reloads so every screen shows it. Rejects if it couldn't be saved. */
  update: <T>(change: (family: Family) => Promise<T>) => Promise<T>;
  retry: () => void;
}

const EMPTY_DIARY: Diary = { checkIns: [], daysOff: [] };
const NO_MEDICINES: MedicineRecord[] = [];
const NO_FOOD: FoodRecord = { meals: [], lists: { ask: [], confirmed: [] } };

const NOTHING_SHARED: SharedRecord = { lessonsRead: [], reminders: startingSettings([]) };

const FamilyContext = createContext<FamilyContextValue | null>(null);

async function openFamily() {
  const db = await openDatabaseAsync("family.db");
  await migrate(db);
  const family = createFamily(db, { newId: randomUUID, now: () => new Date().toISOString() });
  return { family, records: await family.load(), shared: await family.loadShared() };
}

/**
 * Opens the saved data without holding up the screen. The emergency steps have to show even if the
 * data is slow, locked or damaged, so a failure is a status here and never an error that's thrown.
 */
export function FamilyProvider({ children }: PropsWithChildren) {
  const [family, setFamily] = useState<Family | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [records, setRecords] = useState<ChildRecord[]>([]);
  const [shared, setShared] = useState<SharedRecord>(NOTHING_SHARED);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(
    () =>
      openFamily().then(
        (opened) => {
          setRecords(opened.records);
          setShared(opened.shared);
          setFamily(opened.family);
          setStatus("ready");
        },
        (error: unknown) => {
          console.error("Couldn't open the saved data", error);
          setStatus("failed");
        },
      ),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  // iOS can start the app while the phone is locked and its files can't be read yet.
  useEffect(() => {
    if (status !== "failed") return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void load();
    });
    return () => subscription.remove();
  }, [status, load]);

  const update = useCallback(
    async <T,>(change: (family: Family) => Promise<T>) => {
      if (!family) throw new Error("The saved data isn't open.");
      const result = await change(family);
      setRecords(await family.load());
      setShared(await family.loadShared());
      return result;
    },
    [family],
  );

  const value = useMemo(() => {
    const childList = records.map((r) => r.child);
    return {
      status,
      childList,
      child: childList.find((c) => c.id === selectedId) ?? childList[0],
      diaryOf: (childId: string) =>
        records.find((r) => r.child.id === childId)?.diary ?? EMPTY_DIARY,
      medicinesOf: (childId: string) =>
        records.find((r) => r.child.id === childId)?.medicines ?? NO_MEDICINES,
      foodOf: (childId: string) => records.find((r) => r.child.id === childId)?.food ?? NO_FOOD,
      shared,
      records,
      recordOf: (childId: string) => records.find((r) => r.child.id === childId),
      selectChild: setSelectedId,
      update,
      retry: () => void load(),
    };
  }, [status, records, shared, selectedId, update, load]);
  return <FamilyContext value={value}>{children}</FamilyContext>;
}

export function useFamily(): FamilyContextValue {
  const value = use(FamilyContext);
  if (!value) throw new Error("useFamily must be used inside FamilyProvider");
  return value;
}
