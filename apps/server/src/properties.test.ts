import { describe, expect, it } from "vitest";
import {
  accountHealth,
  auditCategory,
  auditSeverity,
  base32Decode,
  base32Encode,
  buyingGroup,
  expectedCloseDate,
  parseCsv,
  totpCode,
  verifyTotp,
} from "./index.js";
import { APP_PAGE_HTML, LOGIN_PAGE_HTML } from "./pages.js";

/** Deterministic PRNG so property failures are reproducible. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inlineScripts(html: string): string[] {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1] ?? "");
}

describe("served pages", () => {
  it("property: every inline script parses as JavaScript", () => {
    for (const html of [APP_PAGE_HTML, LOGIN_PAGE_HTML]) {
      for (const script of inlineScripts(html)) {
        expect(() => new Function(script)).not.toThrow();
      }
    }
  });

  it("property: every element id is unique", () => {
    for (const html of [APP_PAGE_HTML, LOGIN_PAGE_HTML]) {
      const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("property: every getElementById reference resolves (static or dynamically created)", () => {
    const html = APP_PAGE_HTML;
    const defined = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
    const script = inlineScripts(html).join("\n");
    const dynamicExact = new Set(
      [...script.matchAll(/\.id = "([^"]+)"/g)].map((m) => m[1]),
    );
    const dynamicPrefixes = [...script.matchAll(/\.id = "([^"]+-)" \+/g)].map(
      (m) => m[1],
    );
    const referenced = new Set(
      [...script.matchAll(/getElementById\("([^"]+)"\)/g)].map((m) => m[1]),
    );
    const missing = [...referenced].filter(
      (id) =>
        !defined.has(id) &&
        !dynamicExact.has(id) &&
        !dynamicPrefixes.some((prefix) => (id ?? "").startsWith(prefix ?? "")),
    );
    expect(missing).toEqual([]);
  });

  it("property: every navigation target has a view section", () => {
    const html = APP_PAGE_HTML;
    const targets = [...html.matchAll(/data-view="([^"]+)"/g)].map((m) => m[1]);
    expect(targets.length).toBeGreaterThan(0);
    for (const target of targets) {
      expect(html).toContain(`id="view-${target}"`);
    }
  });
});

describe("parseCsv", () => {
  const rnd = mulberry32(42);
  const alphabet = ["a", "b", "Z", "0", " ", ",", '"', "\n", "é", "·"];
  const randomCell = () => {
    const len = Math.floor(rnd() * 12);
    let out = "";
    for (let i = 0; i < len; i++) out += alphabet[Math.floor(rnd() * alphabet.length)] ?? "";
    return out;
  };
  const escapeCell = (cell: string) =>
    /[",\r\n]/.test(cell) ? '"' + cell.replace(/"/g, '""') + '"' : cell;

  it("property: escaped rows round-trip through the parser", () => {
    for (let round = 0; round < 60; round++) {
      const rows: string[][] = [];
      const rowCount = 1 + Math.floor(rnd() * 5);
      for (let r = 0; r < rowCount; r++) {
        const cols = 1 + Math.floor(rnd() * 4);
        const row = Array.from({ length: cols }, randomCell);
        // rows made only of whitespace are intentionally skipped by the parser
        if (row.some((c) => c.trim() !== "")) rows.push(row);
      }
      const csv = rows.map((row) => row.map(escapeCell).join(",")).join("\r\n");
      expect(parseCsv(csv)).toEqual(rows);
    }
  });

  it("property: CRLF and LF produce identical rows", () => {
    const csv = 'name,note\n"Ada, A.",hello\nx,y';
    expect(parseCsv(csv.replace(/\n/g, "\r\n"))).toEqual(parseCsv(csv));
  });

  it("property: newlines inside quoted cells are preserved verbatim", () => {
    expect(parseCsv('a,"line1\nline2"\nb,c')).toEqual([
      ["a", "line1\nline2"],
      ["b", "c"],
    ]);
  });
});

describe("TOTP", () => {
  it("property: base32 round-trips arbitrary bytes", () => {
    const rnd = mulberry32(7);
    for (let round = 0; round < 40; round++) {
      const len = 1 + Math.floor(rnd() * 32);
      const bytes = Buffer.from(Array.from({ length: len }, () => Math.floor(rnd() * 256)));
      expect(base32Decode(base32Encode(bytes))).toEqual(bytes);
    }
  });

  it("property: codes are 6 digits and the current code always verifies", () => {
    const rnd = mulberry32(11);
    const step = Math.floor(Date.now() / 30_000);
    for (let round = 0; round < 40; round++) {
      const secret = base32Encode(Buffer.from(Array.from({ length: 20 }, () => Math.floor(rnd() * 256))));
      const code = totpCode(secret, step);
      expect(code).toMatch(/^\d{6}$/);
      expect(verifyTotp(secret, code)).toBe(true);
    }
  });

  it("property: codes far outside the window never verify", () => {
    const secret = base32Encode(Buffer.from("property-test-secret!" + "00000"));
    const step = Math.floor(Date.now() / 30_000);
    const windowCodes = new Set([-1, 0, 1].map((d) => totpCode(secret, step + d)));
    for (const delta of [-10, -5, 5, 10]) {
      const distant = totpCode(secret, step + delta);
      if (windowCodes.has(distant)) continue; // guard against the 1-in-a-million collision
      expect(verifyTotp(secret, distant)).toBe(false);
    }
    expect(verifyTotp(secret, "12345")).toBe(false);
    expect(verifyTotp(secret, "abcdef")).toBe(false);
  });
});

describe("derived domain helpers", () => {
  it("property: accountHealth is healthy with no open deals and monotone in recency", () => {
    const now = Date.now();
    expect(accountHealth(0, null)).toBe("healthy");
    for (let open = 1; open <= 5; open++) {
      // older activity can never be healthier than newer activity
      expect(accountHealth(open, now)).toBe("healthy");
      expect(accountHealth(open, now - 31 * 24 * 3600_000)).toBe("at_risk");
      expect(accountHealth(open, null)).toBe("at_risk");
    }
  });

  it("property: buyingGroup always returns a known group and is title-driven", () => {
    const groups = new Set(["buyer", "champion", "legal", "other"]);
    const rnd = mulberry32(3);
    const titles = ["CTO", "Procurement", "Operations Manager", "Owner", "Survey Lead", "Fleet Lead", "", "wizard"];
    for (let round = 0; round < 50; round++) {
      const title = round < titles.length ? (titles[round] ?? "") : "role-" + Math.floor(rnd() * 100);
      expect(groups.has(buyingGroup(title))).toBe(true);
    }
    expect(buyingGroup("CTO")).toBe("legal");
    expect(buyingGroup("Owner")).toBe("buyer");
    expect(buyingGroup("Operations Manager")).toBe("champion");
  });

  it("property: auditSeverity is total and escalates on rejection/rollback", () => {
    const values = new Set(["Info", "Elevated", "Critical"]);
    const rnd = mulberry32(5);
    for (let round = 0; round < 50; round++) {
      const code = (["action.", "auth.", "report.", "admin."][Math.floor(rnd() * 4)] ?? "action.") + Math.floor(rnd() * 1000);
      expect(values.has(auditSeverity(code))).toBe(true);
      expect(auditCategory(code, null)).toBeTruthy();
    }
    expect(auditSeverity("action.rejected")).toBe("Critical");
    expect(auditSeverity("action.rollback")).toBe("Critical");
    expect(auditSeverity("action.executed")).toBe("Elevated");
    expect(auditSeverity("action.authorized")).toBe("Info");
  });

  it("property: expectedCloseDate is never in the past", () => {
    const rnd = mulberry32(9);
    const now = new Date();
    for (let round = 0; round < 40; round++) {
      const ageDays = Math.floor(rnd() * 700);
      const deal = {
        id: "d",
        tenantId: "t",
        entityType: "deal",
        name: "Deal",
        createdAt: new Date(now.getTime() - ageDays * 86_400_000).toISOString(),
        updatedAt: now.toISOString(),
      } as Parameters<typeof expectedCloseDate>[0];
      const fields = new Map<string, unknown>(
        rnd() > 0.5 ? [["expectedCloseDate", "2020-01-01T00:00:00Z"]] : [],
      );
      expect(expectedCloseDate(deal, fields, now).getTime()).toBeGreaterThanOrEqual(now.getTime());
    }
  });
});
