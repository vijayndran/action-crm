import { z } from "zod";

export const CONTRACTS_VERSION = "0.0.0";

export const TenantId = z.string().uuid();
export type TenantId = z.infer<typeof TenantId>;

export const EntityType = z.enum([
  "person",
  "account",
  "deal",
  "activity",
  "document",
  "case",
  "order",
  "lead",
  "contract",
  "document",
  "target",
  "quote",
  "project",
  "task",
  "work_order",
]);
export type EntityType = z.infer<typeof EntityType>;

export * from "./events.js";
