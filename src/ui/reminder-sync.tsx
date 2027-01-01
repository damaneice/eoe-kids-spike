import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { AppState } from "react-native";
import { localDate } from "@/domain/dates";
import { remindersFor } from "@/domain/reminders";
import { localReminders, type ReminderPermission } from "../../modules/local-reminders";
import { useFamily } from "./family-context";
import { lockedPhoneWords } from "./reminder-words";
import { useStuckToday } from "./use-stuck-today";

interface ReminderSyncValue {
  /** Null until the phone has said. */
  permission: ReminderPermission | null;
  /** Asks the phone to allow reminders. It only shows its question once. */
  ask: () => Promise<void>;
}

const ReminderSyncContext = createContext<ReminderSyncValue>({
  permission: null,
  ask: async () => {},
});

/**
 * Keeps the phone's reminders matching what's written down: again after every change, and each time
 * the app opens. A problem here must never get in the way of the app, so it's only logged.
 */
export function ReminderSync({ children }: PropsWithChildren) {
  const { status, records, childList, shared } = useFamily();
  const [permission, setPermission] = useState<ReminderPermission | null>(null);
  const queue = useRef(Promise.resolve());
  const openedAlready = useRef(false);
  const stuckToday = useStuckToday();

  const sync = useCallback(
    (mayAsk: boolean) => {
      const work = async () => {
        const now = new Date();
        const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        const settings = shared.reminders;
        const due = remindersFor(records, settings, { today: localDate(now), time });

        const before = await localReminders.permission();
        const asks = mayAsk && before === "not-asked" && due.length > 0;
        const allowed = asks ? await localReminders.askPermission() : before;
        setPermission(allowed);
        if (allowed !== "granted") return;
        await localReminders.replaceAll(
          due.map((r) => ({
            at: `${r.date}T${r.time}`,
            text: lockedPhoneWords(r, childList, settings.names),
          })),
        );
      };
      // One at a time, so an older set can't land on top of a newer one.
      queue.current = queue.current
        .then(work)
        .catch((error: unknown) => console.error("Couldn't set the reminders", error));
      return queue.current;
    },
    [records, childList, shared],
  );

  useEffect(() => {
    if (status !== "ready") return;
    // The phone's question only comes after they save something, never when the app opens and never
    // on a day food was stuck.
    void sync(openedAlready.current && !stuckToday);
    openedAlready.current = true;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void sync(false);
    });
    return () => subscription.remove();
  }, [status, sync, stuckToday]);

  const ask = useCallback(async () => {
    try {
      await localReminders.askPermission();
    } catch (error) {
      console.error("Couldn't ask about reminders", error);
    }
    await sync(false);
  }, [sync]);

  const value = useMemo(() => ({ permission, ask }), [permission, ask]);
  return <ReminderSyncContext value={value}>{children}</ReminderSyncContext>;
}

export function useReminderPermission(): ReminderSyncValue {
  return use(ReminderSyncContext);
}
