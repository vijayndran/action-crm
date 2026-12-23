import {
  explainField as dbExplainField,
  listCurrentFields,
  type FieldRecord,
  type Queryable,
} from "@engine/db";

export interface FieldProvenanceView {
  entityId: string;
  field: string;
  value: unknown;
  sourceId: string | null;
  confidence: number | null;
  model: string | null;
  promptVersion: string | null;
  observedAt: string;
  supersedes: string | null;
  fieldRecordId: string;
  /** Field record ids oldest -> current (lineage). */
  lineage: string[];
}

/** Pure mapper: current field record + full history -> provenance view. */
export function toFieldProvenance(
  current: FieldRecord,
  history: FieldRecord[],
): FieldProvenanceView {
  return {
    entityId: current.entityId,
    field: current.field,
    value: current.value,
    sourceId: current.sourceId,
    confidence: current.confidence,
    model: current.model,
    promptVersion: current.promptVersion,
    observedAt: current.observedAt,
    supersedes: current.supersedes,
    fieldRecordId: current.id,
    lineage: history.map((h) => h.id),
  };
}

export async function explainField(
  db: Queryable,
  tenantId: string,
  entityId: string,
  field: string,
): Promise<FieldProvenanceView | null> {
  const explained = await dbExplainField(db, tenantId, entityId, field);
  if (!explained) return null;
  return toFieldProvenance(explained.field, explained.history);
}

/** Provenance for every current field on an entity. */
export async function explainEntity(
  db: Queryable,
  tenantId: string,
  entityId: string,
): Promise<FieldProvenanceView[]> {
  const fields = await listCurrentFields(db, tenantId, entityId);
  const views: FieldProvenanceView[] = [];
  for (const f of fields) {
    const explained = await dbExplainField(db, tenantId, entityId, f.field);
    views.push(toFieldProvenance(f, explained?.history ?? [f]));
  }
  return views;
}
