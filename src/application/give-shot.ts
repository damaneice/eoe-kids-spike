import type { ShotSpot } from "@/domain/medicine";
import type { MedicineRepository, ShotRepository } from "@/domain/repositories";
import { nextAfterOnTime, oneFewer } from "@/domain/shots";
import type { LocalDate } from "@/domain/types";
import { findShot } from "./find-medicine";

/**
 * Records a shot given on the day it was due, today or earlier. Only then does the next date move
 * by the family's schedule. Returns that date, or null if they have to add it.
 */
export class GiveShot {
  constructor(
    private readonly medicines: MedicineRepository,
    private readonly shots: ShotRepository,
  ) {}

  async execute(
    medicineId: string,
    spot: ShotSpot | null,
    today: LocalDate,
  ): Promise<LocalDate | null> {
    const medicine = await findShot(this.medicines, medicineId);
    const due = medicine.nextShot;
    if (due === null || due > today) throw new Error("No shot is due.");

    const nextShot = nextAfterOnTime(due, medicine.schedule);
    await this.shots.record(
      { medicineId, date: due, spot },
      { nextShot, shotsLeft: oneFewer(medicine.shotsLeft) },
    );
    return nextShot;
  }
}
