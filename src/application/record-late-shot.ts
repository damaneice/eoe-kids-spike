import type { MedicineRepository, ShotRepository } from "@/domain/repositories";
import { oneFewer } from "@/domain/shots";
import type { LocalDate } from "@/domain/types";
import { findShot } from "./find-medicine";

export interface LateShot {
  medicineId: string;
  givenOn: LocalDate;
  /** The date the family was given, or null if they don't know it yet. */
  nextShot: LocalDate | null;
}

/** Records a late shot. The next date is only ever the one the family typed, or blank. */
export class RecordLateShot {
  constructor(
    private readonly medicines: MedicineRepository,
    private readonly shots: ShotRepository,
  ) {}

  async execute({ medicineId, givenOn, nextShot }: LateShot, today: LocalDate): Promise<void> {
    const medicine = await findShot(this.medicines, medicineId);
    if (givenOn > today) throw new Error("A shot can't be given in the future.");
    if (nextShot !== null && nextShot <= givenOn) {
      throw new Error("The next shot has to be after this one.");
    }
    await this.shots.record(
      { medicineId, date: givenOn, spot: null },
      { nextShot, shotsLeft: oneFewer(medicine.shotsLeft) },
    );
  }
}
