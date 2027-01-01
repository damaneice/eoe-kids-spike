import type { WeeklyAnswerRepository } from "@/domain/repositories";
import type { LocalDate } from "@/domain/types";
import { weekOf, type WeeklyAnswer } from "@/domain/weekly";

/** Saves how much EoE changed eating this week. It can be changed until the week is over. */
export class SaveWeeklyAnswer {
  constructor(private readonly answers: WeeklyAnswerRepository) {}

  async execute(childId: string, answer: WeeklyAnswer, today: LocalDate): Promise<void> {
    if (answer.week !== weekOf(today)) throw new Error(`${answer.week} isn't this week.`);
    const changes = answer.amount === "no" ? [] : answer.changes;
    await this.answers.save(childId, { ...answer, changes });
  }
}
