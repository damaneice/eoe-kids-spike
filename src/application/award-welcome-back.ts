import { cameBack } from "@/domain/badges";
import type { BadgeRepository, CheckInRepository } from "@/domain/repositories";

/** Keeps “Welcome back” after a check-in that follows a break. */
export class AwardWelcomeBack {
  constructor(
    private readonly badges: BadgeRepository,
    private readonly checkIns: Pick<CheckInRepository, "list">,
  ) {}

  async execute(childId: string): Promise<void> {
    const checkIns = await this.checkIns.list(childId);
    if (cameBack({ checkIns, daysOff: [] })) await this.badges.keep(childId, "welcome-back", 1);
  }
}
