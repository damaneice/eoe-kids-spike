import type { ClockTime } from "@/domain/reminders";

/** 7:00 PM */
export function clockWords(time: ClockTime): string {
  return new Date(`2026-01-01T${time}:00`).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}
