export interface Actor {
  userId: string | null;
  roles: string[];
  /** Request source address, recorded in the audit ledger when available. */
  ip?: string | null;
}

export interface ActionRequest {
  type: string;
  tenantId: string;
  amountUsd?: number | null;
  discountPct?: number | null;
}

export interface Decision {
  allowed: boolean;
  requiresApproval: boolean;
  reason: string;
}

export class PolicyError extends Error {
  readonly statusCode = 403;
  constructor(message: string) {
    super(message);
    this.name = "PolicyError";
  }
}

/** Action types that leave the system (require an explicit allow decision). */
export const EXTERNAL_ACTIONS = new Set([
  "send_email",
  "book_meeting",
  "generate_quote",
  "apply_discount",
  "update_stage",
  "delete_entity",
  "rollback",
]);

interface ActionRule {
  roles: string[];
}

const RULES: Record<string, ActionRule> = {
  send_email: { roles: ["seller", "approver", "admin"] },
  book_meeting: { roles: ["seller", "approver", "admin"] },
  update_stage: { roles: ["seller", "approver", "admin"] },
  generate_quote: { roles: ["seller", "approver", "admin"] },
  apply_discount: { roles: ["seller", "approver", "admin"] },
  delete_entity: { roles: ["admin"] },
  rollback: { roles: ["approver", "admin"] },
};

export const QUOTE_APPROVAL_THRESHOLD_USD = 100_000;
export const DISCOUNT_APPROVAL_THRESHOLD_PCT = 20;

/** Fail-closed authorization decision for an action. */
export function authorize(actor: Actor, action: ActionRequest): Decision {
  const rule = RULES[action.type];
  if (!rule) {
    return {
      allowed: false,
      requiresApproval: false,
      reason: `unknown action type: ${action.type}`,
    };
  }
  const hasRole = actor.roles.some((r) => rule.roles.includes(r));
  if (!hasRole) {
    return {
      allowed: false,
      requiresApproval: false,
      reason: `role(s) [${actor.roles.join(", ") || "none"}] cannot ${action.type}`,
    };
  }
  if (
    action.type === "generate_quote" &&
    action.amountUsd != null &&
    action.amountUsd > QUOTE_APPROVAL_THRESHOLD_USD
  ) {
    return {
      allowed: false,
      requiresApproval: true,
      reason: `quote above $${QUOTE_APPROVAL_THRESHOLD_USD} requires approval`,
    };
  }
  if (action.type === "apply_discount") {
    const pct = action.discountPct ?? 0;
    if (pct > DISCOUNT_APPROVAL_THRESHOLD_PCT) {
      return {
        allowed: false,
        requiresApproval: true,
        reason: `discount above ${DISCOUNT_APPROVAL_THRESHOLD_PCT}% requires approval`,
      };
    }
  }
  return { allowed: true, requiresApproval: false, reason: "ok" };
}

export function assertAuthorized(actor: Actor, action: ActionRequest): void {
  const decision = authorize(actor, action);
  if (!decision.allowed) throw new PolicyError(decision.reason);
}
