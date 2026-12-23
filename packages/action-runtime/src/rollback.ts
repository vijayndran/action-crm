import {
  getAction,
  setActionStatus,
  setField,
  type Queryable,
} from "@engine/db";
import {
  assertAuthorized,
  recordAudit,
  type Actor,
} from "@engine/policy";
import type { ExecutorDeps, ExecuteResult } from "./exec.js";

/**
 * Compensate an executed action (approver/admin only).
 * email: recorded no-op (cannot unsend); meeting/quote/discount: provider cancel;
 * field updates: restore the previous value as a new field version.
 */
export async function rollbackAction(
  db: Queryable,
  actor: Actor,
  tenantId: string,
  actionId: string,
  deps: ExecutorDeps,
): Promise<ExecuteResult> {
  assertAuthorized(actor, { type: "rollback", tenantId });
  const action = await getAction(db, tenantId, actionId);
  if (!action) throw new Error("action not found");
  if (action.status !== "executed") {
    throw new Error(`only executed actions can roll back (status: ${action.status})`);
  }
  if (!action.reversible) throw new Error("action is not reversible");

  const ref = (action.rollbackRef ?? {}) as Record<string, unknown>;
  switch (ref.kind) {
    case "email":
      break; // cannot unsend; compensation recorded in audit
    case "meeting": {
      if (!deps.meetings) throw new Error("meeting transport not configured");
      await deps.meetings.cancel(String(ref.meetingId ?? ""));
      break;
    }
    case "quote": {
      if (!deps.cpq) throw new Error("cpq provider not configured");
      await deps.cpq.cancelQuote(String(ref.quoteId ?? ""));
      break;
    }
    case "discount": {
      if (!deps.cpq) throw new Error("cpq provider not configured");
      await deps.cpq.applyDiscount(String(ref.quoteId ?? ""), 0);
      break;
    }
    case "field": {
      await setField(db, {
        tenantId,
        entityId: String(ref.entityId ?? ""),
        field: String(ref.field ?? "stage"),
        value: ref.previousValue ?? null,
        sourceId: `rollback:${actionId}`,
        confidence: 1,
        model: "action-runtime/rollback",
        promptVersion: "v1",
      });
      break;
    }
    default:
      throw new Error(`no rollback compensation for kind: ${String(ref.kind)}`);
  }

  await setActionStatus(db, tenantId, actionId, "rolled_back");
  await recordAudit(db, {
    tenantId,
    actorId: actor.userId,
    action: "action.rolled_back",
    entityType: "action",
    entityId: actionId,
    details: { actionType: action.type, rollbackRef: ref },
  });
  return {
    actionId,
    status: "rolled_back",
    alreadyExecuted: false,
    resultRef: ref,
  };
}
