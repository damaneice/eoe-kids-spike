import type { Medicine } from "@/domain/medicine";
import type { MedicineRepository } from "@/domain/repositories";

/** The saved medicine, or an error if it's gone. */
export async function findMedicine(
  medicines: Pick<MedicineRepository, "get">,
  id: string,
): Promise<Medicine> {
  const medicine = await medicines.get(id);
  if (!medicine) throw new Error(`No medicine ${id}.`);
  return medicine;
}

export async function findShot(
  medicines: Pick<MedicineRepository, "get">,
  id: string,
): Promise<Medicine> {
  const medicine = await findMedicine(medicines, id);
  if (medicine.kind !== "shot") throw new Error(`Medicine ${id} isn't a shot.`);
  return medicine;
}
