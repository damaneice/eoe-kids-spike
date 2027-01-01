import type { DoctorPlan } from "./types";

/** A doctor's name alone isn't a plan: there'd be nothing to follow and no one to call. */
export function hasPlan(plan: DoctorPlan): boolean {
  return plan.words.trim() !== "" || plan.phone.trim() !== "";
}

const EXTENSION = /^(.*?)(?:,|;|#|\bext(?:ension)?\b\.?|x)\s*:?\s*(\d+)\s*$/i;

/**
 * The number to hand to the phone, or null if it isn't clearly one phone number. An extension is
 * dialed after a pause. Guessing could call the wrong place in an emergency, so this never guesses.
 */
export function dialable(phone: string): string | null {
  const parts = EXTENSION.exec(phone);
  const main = (parts?.[1] ?? phone).trim();
  const extension = parts?.[2];
  if (!/^\+?[\d\s().\-–]+$/.test(main)) return null;

  const digits = main.replace(/[^\d+]/g, "");
  if (digits.length < 3 || digits.length > 16) return null;
  if (!extension) return digits;
  return `${digits},${extension}`;
}
