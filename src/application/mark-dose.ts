import type { Dose } from "@/domain/medicine";
import type { DoseRepository, MedicineRepository } from "@/domain/repositories";
import { findMedicine } from "./find-medicine";

/** Marks a dose given. */
export class MarkDose {
  constructor(
    private readonly medicines: MedicineRepository,
    private readonly doses: DoseRepository,
  ) {}

  async execute(dose: Dose): Promise<void> {
    const medicine = await findMedicine(this.medicines, dose.medicineId);
    if (medicine.kind === "shot") throw new Error("Shots are recorded with GiveShot.");
    await this.doses.add(dose);
  }
}
