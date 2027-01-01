import { useRef } from "react";
import { trouble } from "./strings";
import { useSay } from "./toast";

/** Runs a save once at a time, and says so if it didn't work. */
export function useSave(): (save: () => Promise<void>) => Promise<void> {
  const say = useSay();
  const busy = useRef(false);

  return async (save) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await save();
    } catch (error) {
      console.error("Couldn't save", error);
      say(trouble.notSaved);
    } finally {
      busy.current = false;
    }
  };
}
