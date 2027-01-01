import { createContext, use, useMemo, useState, type PropsWithChildren } from "react";
import type { CheckIn } from "@/domain/types";

export interface CheckInDraft {
  childId: string;
  checkIn: CheckIn;
}

interface DraftValue {
  draft: CheckInDraft | null;
  setDraft: (draft: CheckInDraft) => void;
  /** Changes the answers, starting from the latest ones. */
  change: (edit: (checkIn: CheckIn) => CheckIn) => void;
}

const DraftContext = createContext<DraftValue | null>(null);

/**
 * The check-in being filled in. It's kept above the screens so the emergency screen and What
 * happened? can add to it, and so it's still there when they close.
 */
export function CheckInDraftProvider({ children }: PropsWithChildren) {
  const [draft, setDraft] = useState<CheckInDraft | null>(null);
  const value = useMemo(
    () => ({
      draft,
      setDraft,
      change: (edit: (checkIn: CheckIn) => CheckIn) =>
        setDraft((now) => now && { ...now, checkIn: edit(now.checkIn) }),
    }),
    [draft],
  );
  return <DraftContext value={value}>{children}</DraftContext>;
}

export function useCheckInDraft(): DraftValue {
  const value = use(DraftContext);
  if (!value) throw new Error("useCheckInDraft must be used inside CheckInDraftProvider");
  return value;
}
