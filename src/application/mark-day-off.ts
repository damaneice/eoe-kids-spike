import { canEdit } from "@/domain/dates";
import type { CheckInRepository, DayOffRepository } from "@/domain/repositories";
import type { DayOff, LocalDate } from "@/domain/types";

/** Marks a sick or scope day. A day with a check-in is already covered, so it can't be marked. */
export class MarkDayOff {
  constructor(
    private readonly daysOff: DayOffRepository,
    private readonly checkIns: CheckInRepository,
  ) {}

  async execute(childId: string, dayOff: DayOff, today: LocalDate): Promise<void> {
    if (!canEdit(dayOff.date, today)) throw new Error(`${dayOff.date} can't be changed.`);
    const checkIns = await this.checkIns.list(childId);
    if (checkIns.some((c) => c.date === dayOff.date)) {
      throw new Error(`${dayOff.date} already has a check-in.`);
    }
    await this.daysOff.save(childId, dayOff);
  }
}
