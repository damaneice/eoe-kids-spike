import { wasStuckOn } from "@/domain/check-in";
import { useFamily } from "./family-context";
import { useToday } from "./use-today";

/** Whether any child had food stuck today. Nothing celebrates then: a badge is earned quietly. */
export function useStuckToday(): boolean {
  const { records } = useFamily();
  const today = useToday();
  return records.some(
    ({ diary, stuckEvents }) =>
      wasStuckOn(diary.checkIns, today) || stuckEvents.some((e) => e.date === today),
  );
}
