/** Pure omnichannel routing logic: condition matching + SLA due/breach math. */
import { matchesCondition, type TerritoryCriterionOp } from "./territory.js";

export type { TerritoryCriterionOp };

export function caseConditionMatches(
  fields: Map<string, unknown> | Record<string, unknown>,
  condition: { field: string; op: TerritoryCriterionOp; value: string },
): boolean {
  const value = fields instanceof Map ? fields.get(condition.field) : fields[condition.field];
  return matchesCondition(value, condition.op, condition.value);
}

export function slaDueTimes(
  createdAt: Date,
  firstResponseHours: number,
  resolutionHours: number,
): { firstResponseDue: Date; resolutionDue: Date } {
  return {
    firstResponseDue: new Date(createdAt.getTime() + firstResponseHours * 3_600_000),
    resolutionDue: new Date(createdAt.getTime() + resolutionHours * 3_600_000),
  };
}

export interface SlaLike {
  firstResponseDue: string;
  resolutionDue: string;
  firstRespondedAt: string | null;
  resolvedAt: string | null;
}

export interface SlaBreach {
  firstResponseBreached: boolean;
  resolutionBreached: boolean;
  breached: boolean;
}

export function slaBreach(sla: SlaLike, now: Date = new Date()): SlaBreach {
  const nowMs = now.getTime();
  const firstResponseBreached =
    sla.firstRespondedAt === null && nowMs > new Date(sla.firstResponseDue).getTime();
  const resolutionBreached =
    sla.resolvedAt === null && nowMs > new Date(sla.resolutionDue).getTime();
  return {
    firstResponseBreached,
    resolutionBreached,
    breached: firstResponseBreached || resolutionBreached,
  };
}
