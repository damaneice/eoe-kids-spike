import { useCallback, useEffect, useRef, useState } from "react";
import type { ChildRecord } from "@/family";
import { useFamily } from "./family-context";
import { trouble } from "./strings";
import { useSay } from "./toast";

const PAUSE_MS = 800;

/** Their questions for the doctor. Saved when they stop typing, and again on the way out. */
export function useQuestions({ child, reportQuestions }: ChildRecord) {
  const { update } = useFamily();
  const say = useSay();
  const [questions, setQuestions] = useState(reportQuestions);
  const typed = useRef(reportQuestions);
  const saved = useRef<string | null>(reportQuestions);

  const save = useCallback(async () => {
    const words = typed.current;
    if (words === saved.current) return;
    saved.current = words;
    try {
      await update((family) => family.saveReportQuestions(child.id, words));
    } catch (error) {
      saved.current = null;
      console.error("Couldn't save the questions", error);
      say(trouble.notSaved);
    }
  }, [child.id, update, say]);

  useEffect(() => {
    const timer = setTimeout(() => void save(), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [questions, save]);

  useEffect(() => () => void save(), [save]);

  const change = (words: string) => {
    typed.current = words;
    setQuestions(words);
  };
  return { questions, change };
}
