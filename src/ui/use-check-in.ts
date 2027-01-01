import { router } from "expo-router";
import { blankCheckIn, findCheckIn } from "@/domain/check-in";
import type { CheckIn, Child, Level, LocalDate, TimeOfDay } from "@/domain/types";
import { useCheckInDraft } from "./check-in-draft";
import { useFamily } from "./family-context";
import { useToday } from "./use-today";

interface Opening {
  date: LocalDate;
  time?: TimeOfDay;
  level?: Level;
}

/** Opens the check-in screen, with whatever was already saved for that day. */
export function useOpenCheckIn(child: Child): (opening: Opening) => void {
  const { diaryOf } = useFamily();
  const { setDraft } = useCheckInDraft();

  return ({ date, time = "day", level }) => {
    const saved = findCheckIn(diaryOf(child.id).checkIns, date, time) ?? blankCheckIn(date, time);
    setDraft({ childId: child.id, checkIn: { ...saved, level: level ?? saved.level } });
    router.push("/check-in");
  };
}

/** Saves a check-in, then returns where to go next. */
export function useSaveCheckIn() {
  const { diaryOf, update, selectChild } = useFamily();
  const today = useToday();

  return async (childId: string, checkIn: CheckIn) => {
    const { date, time } = checkIn;
    const isNewDay = !diaryOf(childId).checkIns.some((c) => c.date === date);
    await update((family) => family.saveCheckIn(childId, checkIn, today));
    selectChild(childId);
    return {
      pathname: "/finish" as const,
      params: { child: childId, date, time, newDay: isNewDay ? "yes" : "no" },
    };
  };
}
