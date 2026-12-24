export interface TrainRow {
  x: number[];
  y: 0 | 1;
}

export const DEAL_FEATURE_NAMES = [
  "logAmount",
  "hasChampion",
  "competitorMentioned",
  "daysSinceReplyCapped",
  "activitiesCapped",
  "stageOrdinal",
];

export const LEAD_FEATURE_NAMES = [
  "logCompanySize",
  "hasBusinessEmail",
  "sourceIntent",
  "daysSinceReplyCapped",
  "activitiesCapped",
  "hasChampion",
];

function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const e = Math.exp(z);
  return e / (1 + e);
}

export function predictLogistic(
  model: { bias: number; coefficients: number[] },
  x: number[],
): number {
  let z = model.bias;
  for (let i = 0; i < model.coefficients.length; i++) {
    z += (model.coefficients[i] ?? 0) * (x[i] ?? 0);
  }
  return Math.min(1, Math.max(0, sigmoid(z)));
}

export function trainLogistic(
  rows: TrainRow[],
  opts?: { iterations?: number; learningRate?: number; l2?: number },
): { bias: number; coefficients: number[]; accuracy: number; iterations: number } {
  const first = rows[0];
  if (!first || rows.length === 0) {
    throw new Error("insufficient training data");
  }
  const nFeatures = first.x.length;
  if (nFeatures === 0) {
    throw new Error("insufficient training data");
  }
  let hasPositive = false;
  let hasNegative = false;
  for (const row of rows) {
    if (row.x.length !== nFeatures) {
      throw new Error("insufficient training data");
    }
    if (row.y === 1) hasPositive = true;
    else hasNegative = true;
  }
  if (!hasPositive || !hasNegative) {
    throw new Error("insufficient training data");
  }

  const iterations = opts?.iterations ?? 1000;
  const learningRate = opts?.learningRate ?? 0.5;
  const l2 = opts?.l2 ?? 0.01;
  const n = rows.length;

  let bias = 0;
  const coefficients = Array.from({ length: nFeatures }, () => 0);

  for (let iter = 0; iter < iterations; iter++) {
    let gradBias = 0;
    const gradCoefficients = Array.from({ length: nFeatures }, () => 0);
    for (const row of rows) {
      let z = bias;
      for (let j = 0; j < nFeatures; j++) {
        z += (coefficients[j] ?? 0) * (row.x[j] ?? 0);
      }
      const err = sigmoid(z) - row.y;
      gradBias += err;
      for (let j = 0; j < nFeatures; j++) {
        gradCoefficients[j] = (gradCoefficients[j] ?? 0) + err * (row.x[j] ?? 0);
      }
    }
    bias -= learningRate * (gradBias / n);
    for (let j = 0; j < nFeatures; j++) {
      const w = coefficients[j] ?? 0;
      const grad = (gradCoefficients[j] ?? 0) / n + l2 * w;
      coefficients[j] = w - learningRate * grad;
    }
  }

  let correct = 0;
  for (const row of rows) {
    const p = predictLogistic({ bias, coefficients }, row.x);
    if ((p >= 0.5 ? 1 : 0) === row.y) correct++;
  }

  return { bias, coefficients, accuracy: correct / n, iterations };
}
