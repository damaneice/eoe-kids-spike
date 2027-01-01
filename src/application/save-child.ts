import type { ChildRepository } from "@/domain/repositories";
import type { SetupDraft } from "@/domain/setup";

/** Adds a child, or changes the one with `id`. Returns the child's id. */
export class SaveChild {
  constructor(private readonly children: ChildRepository) {}

  async execute(draft: SetupDraft, id?: string): Promise<string> {
    if (!draft.ageGroup) throw new Error("A child needs an age group.");
    const details = { ...draft, name: draft.name.trim(), ageGroup: draft.ageGroup };
    if (!id) return this.children.add(details);

    await this.children.update(id, details);
    return id;
  }
}
