import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { localDate } from "@/domain/dates";
import type { LocalDate } from "@/domain/types";

const MINUTE_MS = 60_000;

/** Today on this phone. Moves on at midnight, and when the app is opened again on another day. */
export function useToday(): LocalDate {
  const [today, setToday] = useState(() => localDate(new Date()));
  useEffect(() => {
    const refresh = () => setToday(localDate(new Date()));
    const timer = setInterval(refresh, MINUTE_MS);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  return today;
}
