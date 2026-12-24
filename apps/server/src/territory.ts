/** Pure territory criteria matching (shared shape with workflow rules). */

export type TerritoryCriterionOp = "equals" | "contains" | "gte" | "lte";

export interface TerritoryCriterion {
  field: string;
  op: TerritoryCriterionOp;
  value: string;
}

export function isTerritoryCriterion(v: unknown): v is TerritoryCriterion {
  if (typeof v !== "object" || v === null) return false;
  const c = v as Record<string, unknown>;
  return (
    typeof c.field === "string" &&
    c.field.length > 0 &&
    (c.op === "equals" || c.op === "contains" || c.op === "gte" || c.op === "lte") &&
    typeof c.value === "string"
  );
}

export function parseTerritoryCriteria(v: unknown): TerritoryCriterion[] | null {
  if (!Array.isArray(v) || v.length === 0) return null;
  if (!v.every(isTerritoryCriterion)) return null;
  return v as TerritoryCriterion[];
}

/** All criteria must match (AND). Missing fields never match. */
export function matchesCriteria(
  fields: Map<string, unknown> | Record<string, unknown>,
  criteria: TerritoryCriterion[],
): boolean {
  const get = (key: string): unknown =>
    fields instanceof Map ? fields.get(key) : fields[key];
  return criteria.every((c) => matchesCondition(get(c.field), c.op, c.value));
}

export function matchesCondition(value: unknown, op: TerritoryCriterionOp, expected: string): boolean {
  if (value === undefined || value === null || value === "") return false;
  if (op === "gte") {
    const n = Number(value);
    const e = Number(expected);
    return Number.isFinite(n) && Number.isFinite(e) && n >= e;
  }
  if (op === "lte") {
    const n = Number(value);
    const e = Number(expected);
    return Number.isFinite(n) && Number.isFinite(e) && n <= e;
  }
  const actual = String(value).toLowerCase();
  const wanted = expected.toLowerCase();
  if (op === "equals") return actual === wanted;
  return actual.includes(wanted); // contains
}
