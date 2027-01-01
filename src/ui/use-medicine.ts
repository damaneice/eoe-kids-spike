import type { MedicineRecord } from "@/domain/medicine";
import type { Child } from "@/domain/types";
import { useFamily } from "./family-context";

/** Finds a medicine and whose it is. Undefined if it's been removed. */
export function useMedicine(
  id: string | undefined,
): { child: Child; record: MedicineRecord } | undefined {
  const { childList, medicinesOf } = useFamily();
  for (const child of childList) {
    const record = medicinesOf(child.id).find((r) => r.medicine.id === id);
    if (record) return { child, record };
  }
  return undefined;
}
