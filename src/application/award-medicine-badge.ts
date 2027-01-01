import { medicineLevel } from "@/domain/badges";
import type { BadgeRepository, DoseRepository, MedicineRepository } from "@/domain/repositories";

/** Keeps the medicine badge for days marked given in total, never for days in a row. */
export class AwardMedicineBadge {
  constructor(
    private readonly badges: BadgeRepository,
    private readonly medicines: Pick<MedicineRepository, "childOf">,
    private readonly doses: Pick<DoseRepository, "daysGiven">,
  ) {}

  /** After a dose of this medicine is marked given. */
  async execute(medicineId: string): Promise<void> {
    const childId = await this.medicines.childOf(medicineId);
    if (childId === null) throw new Error(`No medicine ${medicineId}.`);
    const level = medicineLevel(await this.doses.daysGiven(childId));
    if (level > 0) await this.badges.keep(childId, "medicine", level);
  }
}
