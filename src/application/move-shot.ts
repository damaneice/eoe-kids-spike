import type { MedicineRepository } from "@/domain/repositories";
import type { LocalDate } from "@/domain/types";
import { findShot } from "./find-medicine";

/** Sets the date the family was given for a shot that hasn't happened, or leaves it blank. */
export class MoveShot {
  constructor(private readonly medicines: MedicineRepository) {}

  async execute(medicineId: string, nextShot: LocalDate | null): Promise<void> {
    const { id, ...details } = await findShot(this.medicines, medicineId);
    await this.medicines.change(id, { ...details, nextShot });
  }
}
