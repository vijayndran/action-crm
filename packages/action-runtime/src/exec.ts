import type { CpqProvider } from "@engine/connectors";
import {
  getAction,
  getCurrentField,
  markExecuted,
  setActionStatus,
  setField,
  type Queryable,
} from "@engine/db";
import {
  PolicyError,
  assertCanExecute,
  guardText,
  recordAudit,
  type Actor,
} from "@engine/policy";

export interface EmailTransport {
  send(
    to: string,
    subject: string,
    bodyText: string,
  ): Promise<{ messageId: string }>;
}

export interface MeetingTransport {
  book(input: {
    title: string;
    startAt: string;
    attendeeEmails: string[];
  }): Promise<{ meetingId: string }>;
  cancel(meetingId: string): Promise<void>;
}

export interface ExecutorDeps {
  email?: EmailTransport;
  meetings?: MeetingTransport;
  cpq?: CpqProvider;
}

export interface ExecuteResult {
  actionId: string;
  status: string;
  alreadyExecuted: boolean;
  resultRef: unknown;
}

function asRecord(v: unknown): Record<string, unknown> {
  return (v ?? {}) as Record<string, unknown>;
}

/**
 * Execute a proposed/approved action exactly once.
 * Flow: load -> policy gate (assertCanExecute) -> atomic claim -> side effect -> fill ref.
 * Duplicate deliveries return alreadyExecuted without re-running the side effect.
 * Caller supplies a tenant-scoped db (withTenant client).
 */
export async function executeAction(
  db: Queryable,
  actor: Actor,
  tenantId: string,
  actionId: string,
  deps: ExecutorDeps,
): Promise<ExecuteResult> {
  const existing = await getAction(db, tenantId, actionId);
  if (!existing) throw new Error("action not found");
  if (existing.status === "executed") {
    return {
      actionId,
      status: "executed",
      alreadyExecuted: true,
      resultRef: existing.rollbackRef,
    };
  }

  const action = await assertCanExecute(db, actor, tenantId, actionId);

  // Content guardrail (F10): outbound email body/subject must pass guardText
  // before the action is claimed or any side effect runs.
  if (action.type === "send_email") {
    const p = asRecord(action.payload);
    const guarded = guardText(
      `${String(p.subject ?? "")}\n${String(p.bodyText ?? "")}`,
    );
    if (!guarded.allowed) {
      const kinds = [...new Set(guarded.violations.map((v) => v.type))].join(", ");
      throw new PolicyError(`guardrail blocked send_email: ${kinds}`);
    }
  }

  const claimed = await markExecuted(db, tenantId, actionId, { pending: true });
  if (!claimed) {
    const current = await getAction(db, tenantId, actionId);
    return {
      actionId,
      status: current?.status ?? "executed",
      alreadyExecuted: true,
      resultRef: current?.rollbackRef,
    };
  }

  const payload = asRecord(action.payload);
  let rollbackRef: Record<string, unknown>;
  try {
    switch (action.type) {
      case "send_email": {
        if (!deps.email) throw new Error("email transport not configured");
        const sent = await deps.email.send(
          String(payload.to ?? ""),
          String(payload.subject ?? ""),
          String(payload.bodyText ?? ""),
        );
        rollbackRef = { kind: "email", messageId: sent.messageId };
        break;
      }
      case "book_meeting": {
        if (!deps.meetings) throw new Error("meeting transport not configured");
        const booked = await deps.meetings.book({
          title: String(payload.title ?? ""),
          startAt: String(payload.startAt ?? ""),
          attendeeEmails: (payload.attendeeEmails as string[]) ?? [],
        });
        rollbackRef = { kind: "meeting", meetingId: booked.meetingId };
        break;
      }
      case "generate_quote": {
        if (!deps.cpq) throw new Error("cpq provider not configured");
        const quote = await deps.cpq.createQuote({
          dealId: String(payload.dealId ?? ""),
          lines:
            (payload.lines as {
              sku: string;
              qty: number;
              unitPriceUsd: number;
            }[]) ?? [],
          discountPct: (payload.discountPct as number) ?? undefined,
        });
        rollbackRef = {
          kind: "quote",
          quoteId: quote.id,
          totalUsd: quote.totalUsd,
        };
        break;
      }
      case "apply_discount": {
        if (!deps.cpq) throw new Error("cpq provider not configured");
        const quote = await deps.cpq.applyDiscount(
          String(payload.quoteId ?? ""),
          Number(payload.discountPct ?? 0),
        );
        rollbackRef = {
          kind: "discount",
          quoteId: quote.id,
          discountPct: quote.discountPct,
          totalUsd: quote.totalUsd,
        };
        break;
      }
      case "update_stage": {
        const entityId = String(payload.entityId ?? action.targetEntityId ?? "");
        const field = String(payload.field ?? "stage");
        const prev = await getCurrentField(db, tenantId, entityId, field);
        await setField(db, {
          tenantId,
          entityId,
          field,
          value: payload.value ?? null,
          sourceId: `action:${actionId}`,
          confidence: 1,
          model: "action-runtime/executor",
          promptVersion: "v1",
        });
        rollbackRef = {
          kind: "field",
          entityId,
          field,
          previousValue: prev?.value ?? null,
          hadPrevious: prev !== null,
        };
        break;
      }
      default:
        throw new Error(`unsupported action type: ${action.type}`);
    }
  } catch (err) {
    await setActionStatus(db, tenantId, actionId, "failed", {
      rollbackRef: { error: err instanceof Error ? err.message : String(err) },
    });
    throw err;
  }

  await setActionStatus(db, tenantId, actionId, "executed", { rollbackRef });
  await recordAudit(db, {
    tenantId,
    actorId: actor.userId,
    action: "action.executed",
    entityType: "action",
    entityId: actionId,
    details: { actionType: action.type, rollbackRef },
  });
  return { actionId, status: "executed", alreadyExecuted: false, resultRef: rollbackRef };
}
