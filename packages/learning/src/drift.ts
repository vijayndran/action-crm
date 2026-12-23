export interface DriftReport {
  drift: boolean;
  meanShift: number;
  ksStatistic: number;
}

function mean(xs: number[]): number {
  return xs.length === 0 ? 0 : xs.reduce((s, v) => s + v, 0) / xs.length;
}

function ksStatistic(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  const values = [...new Set([...sa, ...sb])].sort((x, y) => x - y);
  let maxDiff = 0;
  let ia = 0;
  let ib = 0;
  for (const v of values) {
    while (ia < sa.length && (sa[ia] as number) <= v) ia++;
    while (ib < sb.length && (sb[ib] as number) <= v) ib++;
    const diff = Math.abs(ia / sa.length - ib / sb.length);
    if (diff > maxDiff) maxDiff = diff;
  }
  return maxDiff;
}

/** Distribution drift via mean shift + two-sample KS statistic. */
export function detectDrift(
  reference: number[],
  current: number[],
  options?: { meanShiftThreshold?: number; ksThreshold?: number },
): DriftReport {
  const meanShiftThreshold = options?.meanShiftThreshold ?? 0.5;
  const ksThreshold = options?.ksThreshold ?? 0.3;
  const meanShift = Math.abs(mean(current) - mean(reference));
  const ks = ksStatistic(reference, current);
  // Scale mean shift by reference spread so thresholds are unit-robust.
  const refMean = mean(reference);
  const refStd = Math.sqrt(
    reference.reduce((s, v) => s + (v - refMean) ** 2, 0) /
      Math.max(1, reference.length),
  );
  const normalizedShift = refStd > 0 ? meanShift / refStd : meanShift;
  return {
    drift: normalizedShift > meanShiftThreshold || ks > ksThreshold,
    meanShift: normalizedShift,
    ksStatistic: ks,
  };
}

export interface PromptVersion {
  name: string;
  version: string;
  template: string;
}

/** Minimal versioned prompt registry (prompt/model versioning surface). */
export class PromptRegistry {
  private readonly prompts = new Map<string, Map<string, string>>();

  register(name: string, version: string, template: string): void {
    const byName = this.prompts.get(name) ?? new Map<string, string>();
    byName.set(version, template);
    this.prompts.set(name, byName);
  }

  get(name: string, version?: string): PromptVersion | null {
    const byName = this.prompts.get(name);
    if (!byName || byName.size === 0) return null;
    const resolved =
      version ??
      [...byName.keys()].sort((a, b) => a.localeCompare(b)).at(-1);
    if (!resolved) return null;
    const template = byName.get(resolved);
    return template ? { name, version: resolved, template } : null;
  }

  listVersions(name: string): string[] {
    return [...(this.prompts.get(name)?.keys() ?? [])].sort((a, b) =>
      a.localeCompare(b),
    );
  }
}
