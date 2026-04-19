export const clamp = (value: number, min: number, max: number): number => {
  if (Number.isNaN(value)) return min;
  return Math.min(Math.max(value, min), max);
};

export const clamp01 = (value: number): number => clamp(value, 0, 1);

export const round = (value: number, decimals = 2): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

/**
 * Saturating score: rises quickly for the first few hits then plateaus at 1.
 * Avoids runaway boosts from noisy/repetitive transcripts.
 */
export const saturate = (count: number, softCap: number): number => {
  if (count <= 0 || softCap <= 0) return 0;
  return clamp01(count / softCap);
};

export const weightedAverage = (
  parts: ReadonlyArray<{ value: number; weight: number }>,
): number => {
  let total = 0;
  let weightSum = 0;
  for (const { value, weight } of parts) {
    total += value * weight;
    weightSum += weight;
  }
  return weightSum > 0 ? total / weightSum : 0;
};
