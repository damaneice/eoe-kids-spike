import type { VisitRepository } from "@/domain/repositories";
import type { VisitDetails, VisitDraft } from "@/domain/visits";

function checked(draft: VisitDraft): VisitDetails {
  if (!draft.date) throw new Error("A visit needs a date.");
  return { ...draft, date: draft.date };
}

/** Writes down a scope or stretching visit, or changes one. Every word stays as typed. */
export class SaveVisit {
  constructor(private readonly visits: VisitRepository) {}

  async add(childId: string, draft: VisitDraft): Promise<void> {
    await this.visits.add(childId, checked(draft));
  }

  async change(id: string, draft: VisitDraft): Promise<void> {
    await this.visits.change(id, checked(draft));
  }
}
