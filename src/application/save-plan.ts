import { hasPlan } from "@/domain/plan";
import type { PlanRepository } from "@/domain/repositories";
import type { DoctorPlan } from "@/domain/types";

/** Saves the doctor's plan exactly as typed. Saving it empty removes it. */
export class SavePlan {
  constructor(private readonly plans: PlanRepository) {}

  async execute(childId: string, plan: DoctorPlan): Promise<"saved" | "empty"> {
    if (!hasPlan(plan)) {
      await this.plans.remove(childId);
      return "empty";
    }
    await this.plans.save(childId, plan);
    return "saved";
  }
}
