import { blankCheckIn, findCheckIn, withSign } from "@/domain/check-in";
import type { CheckInRepository, StuckEventRepository } from "@/domain/repositories";
import type { StuckEvent } from "@/domain/types";

/**
 * Records food getting stuck, from the red button. That day's check-in gets "Food seemed stuck", so
 * it counts as a hard day. A second event on the same day is kept as well as the first.
 */
export class RecordStuck {
  constructor(
    private readonly events: StuckEventRepository,
    private readonly checkIns: CheckInRepository,
  ) {}

  async execute({ childId, date, ...details }: StuckEvent): Promise<void> {
    const saved = findCheckIn(await this.checkIns.list(childId), date, "day");
    if (saved?.signs.includes("stuck")) {
      await this.events.add({ childId, date, ...details });
      return;
    }
    const checkIn = withSign(saved ?? blankCheckIn(date, "day"), "stuck");
    await this.checkIns.save(childId, { ...checkIn, stuck: details });
  }
}
