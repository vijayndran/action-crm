// UAV tenant seed: AeroSpan Drones — 5,000 customers, 50 sellers, 10 area
// managers (5 regions x 2 territories), 1 VP admin. Deterministic + rerunnable
// (wipes and recreates the tenant). Run: node scripts/seed-uav-tenant.mjs
import { randomUUID } from "node:crypto";
import { createPool, createUser, hashPassword } from "../packages/db/dist/index.js";
import { seedPackFields } from "../packages/vertical-packs/dist/index.js";

const DATABASE_URL =
  process.env.DATABASE_URL ??
  "postgres://postgres:postgres@localhost:55432/action_crm";
const TENANT_ID = "a0a0a0a0-a0a0-4a0a-8a0a-a0a0a0a0a0a0";
const TENANT_NAME = "AeroSpan Drones";
const REGIONS = ["North", "South", "East", "West", "Central"];
const PASSWORD = "password123";

// Deterministic PRNG so reruns produce the same-shaped dataset.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(42);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const randInt = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const DAY = 86_400_000;
const daysAgo = (n) => new Date(Date.now() - Math.floor(rnd() * n) * DAY);

const ADJECTIVES = nowords();
function nowords() {
  return [
    "Northgate", "Riverbend", "Skyline", "Harborview", "Summit", "Pinnacle",
    "Bluepeak", "Stonebridge", "Westfield", "Cedarpoint", "Oakridge", "Fairview",
    "Brookfield", "Hillcrest", "Lakewood", "Ridgeview", "Sunnyvale", "Elmwood",
    "Grandview", "Highland", "Meadowbrook", "Parkway", "Rosewood", "Springfield",
    "Willowcreek", "Ashford", "Bellevue", "Cliffside", "Dunmore", "Eastvale",
    "Foxglove", "Granite", "Havenport", "Ironbridge", "Juniper", "Kestrel",
    "Larkspur", "Millbrook", "Northfield", "Oceanside", "Pinecrest", "Quarry",
    "Redfield", "Silverlake", "Thornbury", "Upland", "Valleyforge", "Westbrook",
    "Yellowpine", "Zephyr",
  ];
}
const CORES = [
  "Agri", "Geo", "Sky", "Terra", "Hydro", "Prime", "Atlas", "Vertex", "Aero",
  "Nova", "Orbit", "Vector", "Zenith", "Beacon", "Compass", "Delta", "Echo",
  "Falcon", "Glide", "Horizon", "Ion", "Jetstream", "Kite", "Lift", "Meridian",
  "Nimbus", "Onyx", "Polar", "Quartz", "Ridge", "Solar", "Talon", "Umbra",
  "Vapor", "Wing", "Xenon", "Yield", "Zeal", "Access", "Bridge",
];
const SUFFIXES = [
  "Agri Corp", "Energy Systems", "Logistics", "Construction", "Farms",
  "Surveying", "Infrastructure", "Mining Group", "Utilities", "Robotics",
];
const FIRST = [
  "James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda",
  "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph",
  "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Daniel", "Nancy", "Matthew",
  "Lisa", "Anthony", "Betty", "Mark", "Margaret", "Donald", "Sandra", "Steven",
  "Ashley", "Paul", "Kimberly", "Andrew", "Emily", "Joshua", "Donna", "Kenneth",
  "Michelle",
];
const LAST = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
  "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
  "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
  "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen",
  "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera",
  "Campbell", "Mitchell", "Carter", "Roberts",
];
const PRODUCTS = [
  "Survey Drone Fleet", "Mapping Package", "Spraying System", "Inspection Kit",
  "Dock-in-a-Box", "Thermal Payload Bundle", "Crop Analytics", "Fleet License Renewal",
];
const TITLES = ["Operations Manager", "Fleet Lead", "Procurement", "CTO", "Survey Lead", "Owner"];
const SUBJECTS = [
  "Intro email — fleet pricing", "Demo call follow-up", "Site visit scheduling",
  "Quote for survey fleet", "Thermal payload questions", "Service contract renewal",
  "Training session request", "Dock-in-a-box walkthrough",
];

const pool = createPool(DATABASE_URL);

async function bulkInsert(sqlHead, rows, columns) {
  for (let i = 0; i < rows.length; i += 500) {
    const chunk = rows.slice(i, i + 500);
    const params = [];
    const tuples = chunk.map((row) => {
      const holders = columns.map((c) => {
        params.push(row[c]);
        return `$${params.length}`;
      });
      return `(${holders.join(", ")})`;
    });
    await pool.query(`${sqlHead} VALUES ${tuples.join(", ")}`, params);
  }
}

async function main() {
  console.log("wiping existing AeroSpan tenant (if any)...");
  await pool.query("DELETE FROM tenants WHERE id = $1", [TENANT_ID]);
  await pool.query("INSERT INTO tenants (id, name) VALUES ($1, $2)", [
    TENANT_ID,
    TENANT_NAME,
  ]);

  // Users: 1 VP admin, 10 area managers (approvers), 50 sellers.
  const passwordHash = await hashPassword(PASSWORD);
  const vp = await createUser(pool, {
    tenantId: TENANT_ID,
    email: "vp@aerospan.demo",
    passwordHash,
    roles: ["admin"],
  });
  const managers = [];
  for (let t = 0; t < 10; t++) {
    managers.push(
      await createUser(pool, {
        tenantId: TENANT_ID,
        email: `manager${String(t + 1).padStart(2, "0")}@aerospan.demo`,
        passwordHash,
        roles: ["approver"],
      }),
    );
  }
  const sellers = [];
  for (let s = 0; s < 50; s++) {
    sellers.push(
      await createUser(pool, {
        tenantId: TENANT_ID,
        email: `seller${String(s + 1).padStart(2, "0")}@aerospan.demo`,
        passwordHash,
        roles: ["seller"],
      }),
    );
  }
  console.log(`users: 1 admin, ${managers.length} managers, ${sellers.length} sellers`);

  await seedPackFields(pool, TENANT_ID);
  console.log("pack fields seeded (b2b-saas)");

  // 5,000 unique company names via seeded shuffle of combinations.
  const combos = [];
  for (const a of ADJECTIVES) {
    for (const c of CORES) {
      for (const s of SUFFIXES) combos.push(`${a} ${c} ${s}`);
    }
  }
  for (let i = combos.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [combos[i], combos[j]] = [combos[j], combos[i]];
  }
  const companies = combos.slice(0, 5000);

  const entities = [];
  const fields = [];
  const accounts = [];
  const addField = (entityId, field, value, at) =>
    fields.push({
      tenant_id: TENANT_ID,
      entity_id: entityId,
      field,
      value: JSON.stringify(value),
      source_id: "seed:uav",
      confidence: 1,
      model: "seed",
      prompt_version: "v1",
      observed_at: at,
    });

  for (let i = 0; i < 5000; i++) {
    const name = companies[i];
    const sellerIdx = Math.floor(i / 100); // 100 customers per seller
    const territoryIdx = Math.floor(sellerIdx / 5); // 5 sellers per territory
    const region = REGIONS[Math.floor(territoryIdx / 2)];
    const roll = rnd();
    const segment = roll < 0.08 ? "enterprise" : roll < 0.5 ? "mid_market" : "smb";
    const at = daysAgo(540);
    const id = randomUUID();
    entities.push({ id, tenant_id: TENANT_ID, entity_type: "account", name, created_at: at });
    addField(id, "name", name, at);
    addField(id, "region", region, at);
    addField(id, "territory", `T${String(territoryIdx + 1).padStart(2, "0")}`, at);
    addField(id, "ownerId", sellers[sellerIdx].id, at);
    addField(id, "segment", segment, at);
    addField(id, "status", "active", at);
    accounts.push({ id, name, segment, at });
  }

  const deals = [];
  const peopleByAccount = new Map();
  for (let i = 0; i < accounts.length; i++) {
    const account = accounts[i];
    const slug = account.name.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const personCount = rnd() < 0.4 ? 2 : 1;
    const persons = [];
    for (let p = 0; p < personCount; p++) {
      const first = pick(FIRST);
      const last = pick(LAST);
      const email =
        p === 0
          ? `${first.toLowerCase()}.${last.toLowerCase()}@${slug}.com`
          : `ops@${slug}.com`;
      const pid = randomUUID();
      entities.push({
        id: pid,
        tenant_id: TENANT_ID,
        entity_type: "person",
        name: `${first} ${last}`,
        created_at: account.at,
      });
      addField(pid, "name", `${first} ${last}`, account.at);
      addField(pid, "email", email, account.at);
      addField(pid, "accountId", account.id, account.at);
      addField(pid, "title", pick(TITLES), account.at);
      persons.push({ id: pid, email });
    }
    peopleByAccount.set(account.id, persons);

    // Deals per account: 15% none, 60% one, 25% two.
    const roll = rnd();
    const dealCount = roll < 0.15 ? 0 : roll < 0.75 ? 1 : 2;
    for (let d = 0; d < dealCount; d++) {
      const stageRoll = rnd();
      const stage =
        stageRoll < 0.35 ? "discovery"
        : stageRoll < 0.6 ? "evaluation"
        : stageRoll < 0.8 ? "proposal"
        : stageRoll < 0.92 ? "negotiation"
        : "closed";
      const amountUsd =
        account.segment === "enterprise" ? randInt(80_000, 450_000)
        : account.segment === "mid_market" ? randInt(15_000, 80_000)
        : randInt(3_000, 15_000);
      const at = daysAgo(180);
      const dealId = randomUUID();
      const dealName = `${account.name} — ${pick(PRODUCTS)}`;
      entities.push({ id: dealId, tenant_id: TENANT_ID, entity_type: "deal", name: dealName, created_at: at });
      addField(dealId, "name", dealName, at);
      addField(dealId, "stage", stage, at);
      addField(dealId, "amountUsd", amountUsd, at);
      addField(dealId, "accountId", account.id, at);
      addField(dealId, "contactEmail", persons[0].email, at);
      addField(dealId, "daysSinceReply", randInt(0, 30), at);
      addField(dealId, "competitorMentioned", rnd() < 0.12, at);
      addField(dealId, "hasChampion", stage === "discovery" ? rnd() < 0.4 : rnd() < 0.75, at);
      addField(dealId, "quoteSent", (stage === "proposal" || stage === "negotiation" || stage === "closed") && rnd() < 0.7, at);
      deals.push({ id: dealId, accountId: account.id, stage });
    }

    // Activities: intro email always, second touch 40%.
    const activityCount = rnd() < 0.4 ? 2 : 1;
    for (let a = 0; a < activityCount; a++) {
      const at = daysAgo(90);
      const aid = randomUUID();
      entities.push({ id: aid, tenant_id: TENANT_ID, entity_type: "activity", name: pick(SUBJECTS), created_at: at });
      addField(aid, "subject", entities[entities.length - 1].name, at);
      addField(aid, "receivedAt", at.toISOString(), at);
      addField(aid, "accountId", account.id, at);
      addField(aid, "fromAddress", persons[0].email, at);
    }
  }

  console.log(`inserting ${entities.length} entities...`);
  await bulkInsert(
    "INSERT INTO entities (id, tenant_id, entity_type, name, created_at)",
    entities,
    ["id", "tenant_id", "entity_type", "name", "created_at"],
  );
  console.log(`inserting ${fields.length} fields...`);
  await bulkInsert(
    "INSERT INTO entity_fields (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version, observed_at)",
    fields,
    ["tenant_id", "entity_id", "field", "value", "source_id", "confidence", "model", "prompt_version", "observed_at"],
  );

  // Actions: 120 proposed (approvals demo) + 80 executed sends.
  const actionRows = [];
  const executedIds = [];
  for (let i = 0; i < 120; i++) {
    const deal = pick(deals);
    const kind = i % 3;
    const isQuote = kind === 1;
    const isDiscount = kind === 2;
    const totalUsd = isQuote ? randInt(20_000, 260_000) : 0;
    actionRows.push({
      id: randomUUID(),
      tenant_id: TENANT_ID,
      type: isQuote || isDiscount ? "generate_quote" : "send_email",
      target_entity_id: deal.id,
      payload: JSON.stringify(
        isQuote || isDiscount
          ? { dealId: deal.id, lines: [{ sku: "ADRONE-X4", qty: 10, unitPriceUsd: totalUsd / 10 }], totalUsd }
          : { to: "ops@customer.test", subject: "Following up", bodyText: "Checking in on the fleet." },
      ),
      status: "proposed",
      executed_at: null,
    });
  }
  for (let i = 0; i < 80; i++) {
    const id = randomUUID();
    executedIds.push(id);
    actionRows.push({
      id,
      tenant_id: TENANT_ID,
      type: "send_email",
      target_entity_id: pick(deals).id,
      payload: JSON.stringify({ to: "ops@customer.test", subject: "Weekly check-in", bodyText: "Thanks for the call." }),
      status: "executed",
      executed_at: daysAgo(30),
    });
  }
  await bulkInsert(
    "INSERT INTO actions (id, tenant_id, type, target_entity_id, payload, status, executed_at)",
    actionRows,
    ["id", "tenant_id", "type", "target_entity_id", "payload", "status", "executed_at"],
  );

  // Outcomes for half the executed sends.
  const outcomeRows = [];
  for (const actionId of executedIds.slice(0, 40)) {
    outcomeRows.push({
      tenant_id: TENANT_ID,
      action_id: actionId,
      result: pick(["replied", "replied", "booked", "won", "no_reply"]),
      signal: JSON.stringify({ source: "seed:uav" }),
    });
  }
  await bulkInsert(
    "INSERT INTO outcomes (tenant_id, action_id, result, signal)",
    outcomeRows,
    ["tenant_id", "action_id", "result", "signal"],
  );

  // Model usage (last 7 days).
  const callRows = [];
  const fns = ["extract", "embed.index", "draft", "classify"];
  for (let i = 0; i < 150; i++) {
    callRows.push({
      tenant_id: TENANT_ID,
      function: pick(fns),
      model: "mock-chat",
      prompt_version: "v1",
      cost_usd: Math.round((0.0004 + rnd() * 0.0056) * 1e6) / 1e6,
      latency_ms: randInt(80, 900),
      created_at: daysAgo(7),
    });
  }
  await bulkInsert(
    "INSERT INTO model_calls (tenant_id, function, model, prompt_version, cost_usd, latency_ms, created_at)",
    callRows,
    ["tenant_id", "function", "model", "prompt_version", "cost_usd", "latency_ms", "created_at"],
  );

  const counts = await pool.query(
    "SELECT entity_type, count(*)::int AS n FROM entities WHERE tenant_id = $1 GROUP BY entity_type ORDER BY entity_type",
    [TENANT_ID],
  );
  console.log("entity counts:", counts.rows.map((r) => `${r.entity_type}=${r.n}`).join(", "));
  console.log(`deals in memory: ${deals.length}`);
  console.log("DONE");
  console.log(`tenant: ${TENANT_NAME} (${TENANT_ID})`);
  console.log("logins (password: password123): vp@aerospan.demo [admin], manager01..10@aerospan.demo [approver], seller01..50@aerospan.demo [seller]");

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
