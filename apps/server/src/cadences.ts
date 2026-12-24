/** Pure segment/cadence helpers (shared shape with territory criteria). */
import { matchesCriteria } from "./territory.js";

export interface SegmentCondition {
  field: string;
  op: "equals" | "contains" | "gte" | "lte";
  value: string;
}

function isSegmentCondition(v: unknown): v is SegmentCondition {
  if (typeof v !== "object" || v === null) return false;
  const c = v as Record<string, unknown>;
  return (
    typeof c.field === "string" &&
    c.field.length > 0 &&
    (c.op === "equals" || c.op === "contains" || c.op === "gte" || c.op === "lte") &&
    typeof c.value === "string"
  );
}

export function parseSegmentConditions(v: unknown): SegmentCondition[] | null {
  if (!Array.isArray(v) || v.length === 0) return null;
  if (!v.every(isSegmentCondition)) return null;
  return v as SegmentCondition[];
}

/** All conditions must match (AND). Missing fields never match. */
export function matchesSegment(
  fields: Map<string, unknown>,
  conditions: SegmentCondition[],
): boolean {
  return matchesCriteria(fields, conditions);
}

export interface CadenceStepLike {
  delayDays: number;
  channel: string;
  subject?: string;
  body?: string;
  actionType?: string;
}

export function parseCadenceSteps(v: unknown): CadenceStepLike[] | null {
  if (!Array.isArray(v) || v.length === 0) return null;
  const steps: CadenceStepLike[] = [];
  for (const item of v) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) return null;
    const s = item as Record<string, unknown>;
    if (typeof s.delayDays !== "number" || !Number.isInteger(s.delayDays) || s.delayDays < 0) {
      return null;
    }
    if (s.channel !== "email" && s.channel !== "task" && s.channel !== "call") {
      return null;
    }
    if (s.subject !== undefined && typeof s.subject !== "string") return null;
    if (s.body !== undefined && typeof s.body !== "string") return null;
    if (s.actionType !== undefined && typeof s.actionType !== "string") return null;
    const step: CadenceStepLike = { delayDays: s.delayDays, channel: s.channel };
    if (typeof s.subject === "string") step.subject = s.subject;
    if (typeof s.body === "string") step.body = s.body;
    if (typeof s.actionType === "string") step.actionType = s.actionType;
    steps.push(step);
  }
  return steps;
}

export function nextDueAt(from: Date, delayDays: number): Date {
  return new Date(from.getTime() + delayDays * 24 * 60 * 60 * 1000);
}
