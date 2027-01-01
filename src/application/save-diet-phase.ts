import { phaseProblem, type DietPhaseDetails } from "@/domain/diet";
import type { DietRepository } from "@/domain/repositories";

function check(phase: DietPhaseDetails): void {
  const problem = phaseProblem(phase);
  if (problem === "no-food") throw new Error("A phase needs a food.");
  if (problem === "ends-before-start") throw new Error("A phase can't end before it starts.");
}

/** Writes down a part of the care team's diet plan, or changes one. Every word stays as typed. */
export class SaveDietPhase {
  constructor(private readonly diet: DietRepository) {}

  async add(childId: string, phase: DietPhaseDetails): Promise<void> {
    check(phase);
    await this.diet.add(childId, phase);
  }

  async change(id: string, phase: DietPhaseDetails): Promise<void> {
    check(phase);
    await this.diet.change(id, phase);
  }
}
