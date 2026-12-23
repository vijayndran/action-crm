import {
  getAction,
  setActionStatus,
  type ActionRecord,
  type Queryable,
} from "@engine/db";
import { authorize, PolicyError, type Actor } from "./authz.js";

export class ApprovalError extends Error {
  readonly statusCode = 409;
  constructor(message: string) {
    super(message);
    this.name = "ApprovalError";
  }
}

export interface AuditInput {
  tenantId: string;
  actorId?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  details?: unknown;
  ip?: string | null;
}

/** Append an immutable audit row (app role has no UPDATE/DELETE on audit_log). */
export async function recordAudit(
  db: Queryable,
  input: AuditInput,
): Promise<void> {
  await db.query(
    `INSERT INTO audit_log (tenant_id, actor_id, action, entity_type, entity_id, details)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [
      input.tenantId,
      input.actorId ?? null,
      input.action,
      input.entityType ?? null,
      input.entityId ?? null,
      JSON.stringify(
        input.ip
          ? { ...(input.details as Record<string, unknown> | undefined), ip: input.ip }
          : (input.details ?? {}),
      ),
    ],
  );
}

function isApprover(actor: Actor): boolean {
  return actor.roles.some((r) => r === "approver" || r === "admin");
}

/** Approve/reject a proposed action. Approver/admin only; decisions are final. */
export async function decideApproval(
  db: Queryable,
  actor: Actor,
  tenantId: string,
  actionId: string,
  decision: "approved" | "rejected",
): Promise<ActionRecord> {
  if (!isApprover(actor)) {
    throw new PolicyError("only approver/admin may decide approvals");
  }
  const action = await getAction(db, tenantId, actionId);
  if (!action) throw new ApprovalError("action not found");
  if (action.status !== "proposed") {
    throw new ApprovalError(`action already ${action.status}`);
  }
  const approval = {
    decision,
    decidedBy: actor.userId,
    at: new Date().toISOString(),
  };
  const updated = await setActionStatus(db, tenantId, actionId, decision, {
    approval,
  });
  if (!updated) throw new ApprovalError("action not found");
  await recordAudit(db, {
    tenantId,
    actorId: actor.userId,
    action: `approval.${decision}`,
    entityType: "action",
    entityId: actionId,
    details: { actionType: action.type },
    ip: actor.ip ?? null,
  });
  return updated;
}

interface ActionPayloadHints {
  amountUsd?: number;
  totalUsd?: number;
  discountPct?: number;
}

/**
 * Gate execution: action must be proposed/approved, actor must be authorized,
 * and approval-gated actions must already be approved. Audits every allow.
 */
export async function assertCanExecute(
  db: Queryable,
  actor: Actor,
  tenantId: string,
  actionId: string,
): Promise<ActionRecord> {
  const action = await getAction(db, tenantId, actionId);
  if (!action) throw new ApprovalError("action not found");
  if (
    action.status !== "proposed" &&
    action.status !== "approved"
  ) {
    throw new ApprovalError(`action cannot execute from status ${action.status}`);
  }
  const payload = (action.payload ?? {}) as ActionPayloadHints;
  const decision = authorize(actor, {
    type: action.type,
    tenantId,
    amountUsd: payload.amountUsd ?? payload.totalUsd ?? null,
    discountPct: payload.discountPct ?? null,
  });
  if (!decision.allowed) {
    if (decision.requiresApproval && action.status !== "approved") {
      throw new PolicyError(`approval required: ${decision.reason}`);
    }
    if (!decision.requiresApproval) throw new PolicyError(decision.reason);
  }
  await recordAudit(db, {
    tenantId,
    actorId: actor.userId,
    action: "action.authorized",
    entityType: "action",
    entityId: actionId,
    details: { actionType: action.type },
    ip: actor.ip ?? null,
  });
  return action;
}
