import {
  explainField as dbExplainField,
  type FieldRecord,
  type Queryable,
} from "@engine/db";

export interface LineageValidation {
  valid: boolean;
  errors: string[];
}

/**
 * Validate a supersede chain (history ordered oldest -> newest):
 * first row supersedes nothing; each next row supersedes its predecessor;
 * ids unique (no branches/cycles expressible in a linear history).
 */
export function validateLineage(history: FieldRecord[]): LineageValidation {
  const errors: string[] = [];
  if (history.length === 0) {
    return { valid: false, errors: ["empty history"] };
  }
  const ids = new Set<string>();
  for (let i = 0; i < history.length; i++) {
    const row = history[i] as FieldRecord;
    if (ids.has(row.id)) errors.push(`duplicate id at index ${i}: ${row.id}`);
    ids.add(row.id);
    if (i === 0) {
      if (row.supersedes !== null) {
        errors.push(`first row must supersede nothing (got ${row.supersedes})`);
      }
    } else {
      const prev = history[i - 1] as FieldRecord;
      if (row.supersedes !== prev.id) {
        errors.push(
          `gap at index ${i}: expected supersedes=${prev.id}, got ${row.supersedes}`,
        );
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

export function currentFromHistory(
  history: FieldRecord[],
): FieldRecord | null {
  return history[history.length - 1] ?? null;
}

/** Fetch + validate the lineage for one entity field. */
export async function getLineage(
  db: Queryable,
  tenantId: string,
  entityId: string,
  field: string,
): Promise<{ history: FieldRecord[]; validation: LineageValidation } | null> {
  const explained = await dbExplainField(db, tenantId, entityId, field);
  if (!explained) return null;
  return {
    history: explained.history,
    validation: validateLineage(explained.history),
  };
}
