import type { RawContact } from "@engine/connectors";

/** Lowercase + strip "+tag" from the local part. */
export function normalizeAddress(address: string): string {
  const a = address.trim().toLowerCase();
  const at = a.indexOf("@");
  if (at <= 0) return a;
  const local = a.slice(0, at).split("+")[0] ?? "";
  return `${local}${a.slice(at)}`;
}

export function domainOf(address: string): string {
  const normalized = normalizeAddress(address);
  const at = normalized.lastIndexOf("@");
  return at >= 0 ? normalized.slice(at + 1) : "";
}

const NAME_STOP = new Set([
  "inc",
  "llc",
  "ltd",
  "gmbh",
  "corp",
  "corporation",
  "co",
  "company",
  "the",
]);

export function nameTokens(name?: string): string[] {
  if (!name) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tok of name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)) {
    if (!tok || NAME_STOP.has(tok) || seen.has(tok)) continue;
    seen.add(tok);
    out.push(tok);
  }
  return out;
}

function jaccard(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const sa = new Set(a);
  const sb = new Set(b);
  let inter = 0;
  for (const t of sa) if (sb.has(t)) inter++;
  const union = sa.size + sb.size - inter;
  return union === 0 ? 0 : inter / union;
}

/**
 * Conservative pairwise identity score in [0,1]:
 * exact normalized address = 1; same domain boosts name similarity;
 * different domains cap the score at 0.5 (same name alone never merges).
 */
export function candidateSimilarity(a: RawContact, b: RawContact): number {
  const na = normalizeAddress(a.address);
  const nb = normalizeAddress(b.address);
  if (na === nb) return 1;
  const nameSim = jaccard(nameTokens(a.name), nameTokens(b.name));
  const da = domainOf(na);
  const db = domainOf(nb);
  const sameDomain = da !== "" && da === db;
  return sameDomain ? 0.5 + 0.5 * nameSim : 0.5 * nameSim;
}

export interface ContactCluster {
  representative: RawContact;
  members: RawContact[];
  confidence: number;
}

export function clusterContacts(
  candidates: RawContact[],
  options?: { threshold?: number },
): ContactCluster[] {
  const threshold = options?.threshold ?? 0.9;
  const n = candidates.length;
  const parent: number[] = Array.from({ length: n }, (_v, i) => i);

  const find = (x: number): number => {
    let root = x;
    while (parent[root] !== root) root = parent[root] as number;
    return root;
  };
  const union = (x: number, y: number): void => {
    const rx = find(x);
    const ry = find(y);
    if (rx !== ry) parent[ry] = rx;
  };

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = candidates[i] as RawContact;
      const b = candidates[j] as RawContact;
      if (candidateSimilarity(a, b) >= threshold) union(i, j);
    }
  }

  const groups = new Map<number, RawContact[]>();
  for (let i = 0; i < n; i++) {
    const root = find(i);
    const list = groups.get(root) ?? [];
    list.push(candidates[i] as RawContact);
    groups.set(root, list);
  }

  const clusters: ContactCluster[] = [];
  for (const members of groups.values()) {
    const sorted = [...members].sort(
      (a, b) =>
        normalizeAddress(a.address).localeCompare(
          normalizeAddress(b.address),
        ) || (a.name ?? "").localeCompare(b.name ?? ""),
    );
    let confidence = 1;
    if (sorted.length > 1) {
      confidence = 0;
      for (let i = 0; i < sorted.length; i++) {
        for (let j = i + 1; j < sorted.length; j++) {
          confidence = Math.max(
            confidence,
            candidateSimilarity(sorted[i] as RawContact, sorted[j] as RawContact),
          );
        }
      }
    }
    clusters.push({
      representative: sorted[0] as RawContact,
      members: sorted,
      confidence,
    });
  }

  clusters.sort((a, b) =>
    normalizeAddress(a.representative.address).localeCompare(
      normalizeAddress(b.representative.address),
    ),
  );
  return clusters;
}
