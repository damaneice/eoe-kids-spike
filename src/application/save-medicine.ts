import { tidyMedicine, type MedicineDetails, type MedicineDraft } from "@/domain/medicine";
import type { MedicineRepository } from "@/domain/repositories";

function checked({ kind, ...draft }: MedicineDraft): MedicineDetails {
  if (!draft.name.trim()) throw new Error("A medicine needs a name.");
  if (!kind) throw new Error("A medicine needs a kind.");
  return tidyMedicine({ ...draft, kind });
}

/** Saves a medicine the family has checked against its label. */
export class SaveMedicine {
  constructor(private readonly medicines: MedicineRepository) {}

  async add(childId: string, draft: MedicineDraft): Promise<string> {
    return this.medicines.add(childId, checked(draft));
  }

  async change(id: string, draft: MedicineDraft): Promise<void> {
    return this.medicines.change(id, checked(draft));
  }
}
