import path from "node:path";
import { fileURLToPath } from "node:url";
import { createPool, databaseUrl } from "./client.js";
import { hashPassword } from "./password.js";
import { createEntity, listEntities } from "./repos/entities.js";
import { setField } from "./repos/fields.js";
import { findTenantByName, insertTenant } from "./repos/tenants.js";
import { createUser, findUserByEmail } from "./repos/users.js";

export async function seed(connectionString: string = databaseUrl()) {
  const pool = createPool(connectionString);
  try {
    let tenant = await findTenantByName(pool, "Demo Tenant");
    if (!tenant) tenant = await insertTenant(pool, "Demo Tenant");

    const demoUser = await findUserByEmail(pool, "demo@acme.com");
    if (!demoUser) {
      await createUser(pool, {
        tenantId: tenant.id,
        email: "demo@acme.com",
        passwordHash: await hashPassword("password123"),
        roles: ["seller"],
      });
      console.log("seed: demo user demo@acme.com / password123");
    }

    const accounts = await listEntities(pool, tenant.id, "account");
    if (accounts.length === 0) {
      const account = await createEntity(pool, {
        tenantId: tenant.id,
        entityType: "account",
        name: "Acme Corp",
      });
      await setField(pool, {
        tenantId: tenant.id,
        entityId: account.id,
        field: "name",
        value: "Acme Corp",
        sourceId: "seed",
        confidence: 1,
        model: "seed",
        promptVersion: "v1",
      });
      console.log(`seed: tenant=${tenant.id} account=${account.id}`);
    } else {
      console.log(`seed: tenant already exists (${tenant.id})`);
    }
    return tenant;
  } finally {
    await pool.end();
  }
}

const isMain =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  seed().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
