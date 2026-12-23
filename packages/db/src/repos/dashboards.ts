import type { Queryable } from "../client.js";

export interface DashboardAppletRef {
  id: string;
  span: number;
}

export interface DashboardLayout {
  applets: DashboardAppletRef[];
}

export interface DashboardRecord {
  userId: string;
  tenantId: string;
  layout: DashboardLayout;
  updatedAt: string;
}

interface DashboardRow {
  user_id: string;
  tenant_id: string;
  layout: DashboardLayout;
  updated_at: Date;
}

function mapDashboard(row: DashboardRow): DashboardRecord {
  return {
    userId: row.user_id,
    tenantId: row.tenant_id,
    layout: row.layout,
    updatedAt: row.updated_at.toISOString(),
  };
}

export async function getDashboard(
  db: Queryable,
  tenantId: string,
  userId: string,
): Promise<DashboardRecord | null> {
  const res = await db.query<DashboardRow>(
    "SELECT user_id, tenant_id, layout, updated_at FROM user_dashboards WHERE tenant_id = $1 AND user_id = $2",
    [tenantId, userId],
  );
  const row = res.rows[0];
  return row ? mapDashboard(row) : null;
}

export async function saveDashboard(
  db: Queryable,
  tenantId: string,
  userId: string,
  layout: DashboardLayout,
): Promise<DashboardRecord> {
  const res = await db.query<DashboardRow>(
    `INSERT INTO user_dashboards (user_id, tenant_id, layout)
     VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (user_id)
     DO UPDATE SET layout = EXCLUDED.layout, updated_at = now()
     RETURNING user_id, tenant_id, layout, updated_at`,
    [userId, tenantId, JSON.stringify(layout)],
  );
  const row = res.rows[0];
  if (!row) throw new Error("saveDashboard: no row returned");
  return mapDashboard(row);
}
