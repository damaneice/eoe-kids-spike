import { canSave, tidy } from "@/domain/check-in";
import { canEdit } from "@/domain/dates";
import type { CheckInRepository } from "@/domain/repositories";
import type { CheckIn, LocalDate } from "@/domain/types";

export class SaveCheckIn {
  constructor(private readonly checkIns: CheckInRepository) {}

  async execute(childId: string, checkIn: CheckIn, today: LocalDate): Promise<void> {
    if (!canSave(checkIn)) throw new Error("A check-in needs a picture or a sign.");
    if (!canEdit(checkIn.date, today)) throw new Error(`${checkIn.date} can't be changed.`);
    await this.checkIns.save(childId, tidy(checkIn));
  }
}
