export interface DedupeRecord {
  id: string;
  entityType: string;
  name: string | null;
  fields: Map<string, unknown>;
}

export interface DuplicateCluster {
  entityIds: string[];
  entityType: string;
  score: number;
  reason: "email" | "phone" | "name";
}

/**
 * Lowercase, strip punctuation (any character that is not a letter, digit,
 * or whitespace is replaced by a space), collapse whitespace, and trim.
 */
export function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizedEmails(record: DedupeRecord): Set<string> {
  const emails = new Set<string>();
  for (const key of ["email", "contactEmail"]) {
    const value = record.fields?.get(key);
    if (typeof value !== "string") continue;
    const normalized = value.trim().toLowerCase();
    if (normalized) emails.add(normalized);
  }
  return emails;
}

function normalizedPhones(record: DedupeRecord): Set<string> {
  const phones = new Set<string>();
  for (const key of ["phone", "mobilePhone"]) {
    const value = record.fields?.get(key);
    if (typeof value !== "string" && typeof value !== "number") continue;
    const digits = String(value).replace(/\D/g, "");
    if (digits.length >= 7) phones.add(digits);
  }
  return phones;
}

function hasIntersection(a: Set<string>, b: Set<string>): boolean {
  for (const value of a) {
    if (b.has(value)) return true;
  }
  return false;
}

function tokenJaccard(normalizedA: string, normalizedB: string): number {
  if (!normalizedA || !normalizedB) return 0;
  const tokensA = new Set(normalizedA.split(" "));
  const tokensB = new Set(normalizedB.split(" "));
  let intersection = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) intersection++;
  }
  const union = tokensA.size + tokensB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function pairScoreAndReason(
  a: DedupeRecord,
  b: DedupeRecord,
): { score: number; reason: "email" | "phone" | "name" } {
  if (hasIntersection(normalizedEmails(a), normalizedEmails(b))) {
    return { score: 1.0, reason: "email" };
  }
  if (hasIntersection(normalizedPhones(a), normalizedPhones(b))) {
    return { score: 0.95, reason: "phone" };
  }
  return { score: nameSimilarity(a, b), reason: "name" };
}

function nameSimilarity(a: DedupeRecord, b: DedupeRecord): number {
  const normalizedA = normalizeName(a.name ?? "");
  const normalizedB = normalizeName(b.name ?? "");
  if (!normalizedA || !normalizedB) return 0;
  // Exact normalized-name match is checked first and scores 0.9;
  // otherwise the score is the token Jaccard itself. (Checking exact
  // match first matters: identical token sets have Jaccard 1.0, which
  // would otherwise mask the 0.9 exact-name score. Note this means
  // reordered-token names, whose normalized forms differ but whose
  // token sets are identical, score 1.0 via the Jaccard term.)
  if (normalizedA === normalizedB) return 0.9;
  return tokenJaccard(normalizedA, normalizedB);
}

/**
 * Pairwise similarity in [0, 1], evaluated in priority order:
 *   1. Shared non-empty email (fields "email" / "contactEmail",
 *      trimmed and lowercased, cross-field matches count) -> 1.0
 *   2. Shared phone (fields "phone" / "mobilePhone", digits only and
 *      at least 7 digits, cross-field matches count) -> 0.95
 *   3. Name similarity -> normalizedA === normalizedB (both non-empty)
 *      ? 0.9 : tokenJaccard(normalizedA, normalizedB), where tokens are
 *      the whitespace-separated tokens of the normalized names. The
 *      exact-match check comes first so identical names score 0.9
 *      rather than the Jaccard of 1.0; for every non-exact pair this
 *      equals max(tokenJaccard, 0). Empty normalized names score 0.
 */
export function pairSimilarity(a: DedupeRecord, b: DedupeRecord): number {
  return pairScoreAndReason(a, b).score;
}

const REASON_PRIORITY: Record<DuplicateCluster["reason"], number> = {
  email: 3,
  phone: 2,
  name: 1,
};

/**
 * Union-find over same-entityType pairs whose similarity is
 * >= (opts.threshold ?? 0.85). Each resulting cluster's score is the
 * max pair similarity within it — in practice the best (highest)
 * pair's score (1.0 for an email pair, 0.95 for a phone pair, else the
 * best name score) — and its reason is that best pair's reason,
 * preferring email over phone over name on ties. Output is sorted by
 * score descending (then entityType, then first entity id, for
 * determinism), entityIds within a cluster are sorted, and singletons
 * are excluded.
 */
export function findDuplicateClusters(
  records: DedupeRecord[],
  opts?: { threshold?: number; dismissedPairs?: ReadonlySet<string> },
): DuplicateCluster[] {
  const threshold = opts?.threshold ?? 0.85;
  const dismissedPairs = opts?.dismissedPairs;
  const n = records.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  const edges: Array<{
    i: number;
    j: number;
    score: number;
    reason: DuplicateCluster["reason"];
  }> = [];

  function find(x: number): number {
    let root = x;
    while (parent[root] !== root) root = parent[root] ?? root;
    while (parent[x] !== root) {
      const next = parent[x] ?? x;
      parent[x] = root;
      x = next;
    }
    return root;
  }

  for (let i = 0; i < n; i++) {
    const a = records[i];
    if (!a) continue;
    for (let j = i + 1; j < n; j++) {
      const b = records[j];
      if (!b) continue;
      if (a.entityType !== b.entityType) continue;
      if (dismissedPairs) {
        const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        if (dismissedPairs.has(key)) continue;
      }
      const { score, reason } = pairScoreAndReason(a, b);
      if (score < threshold) continue;
      edges.push({ i, j, score, reason });
      const rootI = find(i);
      const rootJ = find(j);
      if (rootI !== rootJ) parent[rootJ] = rootI;
    }
  }

  const groups = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const root = find(i);
    const group = groups.get(root);
    if (group) group.push(i);
    else groups.set(root, [i]);
  }

  // Cluster score/reason come from the best edge inside the cluster.
  const bestByRoot = new Map<
    number,
    { score: number; reason: DuplicateCluster["reason"] }
  >();
  for (const edge of edges) {
    const root = find(edge.i);
    const existing = bestByRoot.get(root);
    if (
      !existing ||
      edge.score > existing.score ||
      (edge.score === existing.score &&
        REASON_PRIORITY[edge.reason] > REASON_PRIORITY[existing.reason])
    ) {
      bestByRoot.set(root, { score: edge.score, reason: edge.reason });
    }
  }

  const clusters: DuplicateCluster[] = [];
  for (const [root, members] of groups) {
    if (members.length < 2) continue;
    const first = records[members[0] ?? 0];
    if (!first) continue;
    const best = bestByRoot.get(root);
    clusters.push({
      entityIds: members
        .map((i) => records[i]?.id ?? "")
        .filter((id) => id !== "")
        .sort(),
      entityType: first.entityType,
      score: best?.score ?? 0,
      reason: best?.reason ?? "name",
    });
  }

  clusters.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.entityType !== b.entityType) return a.entityType < b.entityType ? -1 : 1;
    const aFirst = a.entityIds[0] ?? "";
    const bFirst = b.entityIds[0] ?? "";
    return aFirst < bFirst ? -1 : aFirst > bFirst ? 1 : 0;
  });
  return clusters;
}
