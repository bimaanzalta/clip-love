import type { HookSignalName } from '../types';

/**
 * Single tuning surface for the hook detection pipeline.
 * All magic numbers belong here.
 */
export interface ScoringConfig {
  readonly windowing: {
    readonly minSeconds: number;
    readonly maxSeconds: number;
    readonly preferredSeconds: number;
    readonly strideSeconds: number;
    readonly expandBeforeSeconds: number;
    readonly expandAfterSeconds: number;
    readonly mergeGapSeconds: number;
    readonly mergeOverlapRatio: number;
  };

  readonly signalWeights: Record<HookSignalName, number>;

  readonly penalties: {
    readonly vagueContext: number;
    readonly weakWording: number;
    readonly lowDensity: number;
    readonly pronounLead: number;
  };

  readonly thresholds: {
    readonly minCandidateScore: number;
    readonly maxCandidatesForRerank: number;
    readonly finalTopK: number;
    readonly minWordsPerSecond: number;
  };
}

export const defaultScoringConfig: ScoringConfig = {
  windowing: {
    minSeconds: 15,
    maxSeconds: 60,
    preferredSeconds: 35,
    strideSeconds: 12,
    expandBeforeSeconds: 1.5,
    expandAfterSeconds: 2,
    mergeGapSeconds: 2,
    mergeOverlapRatio: 0.5,
  },
  signalWeights: {
    curiosity: 1.4,
    emotion: 1.1,
    controversy: 1.0,
    clarity: 1.0,
    standalone: 1.2,
    storytelling: 0.9,
  },
  penalties: {
    vagueContext: 1.5,
    weakWording: 0.8,
    lowDensity: 0.6,
    pronounLead: 1.2,
  },
  thresholds: {
    minCandidateScore: 3.5,
    maxCandidatesForRerank: 12,
    finalTopK: 5,
    minWordsPerSecond: 1.6,
  },
};

export interface ScoringConfigOverrides {
  readonly maxCandidatesForRerank?: number;
  readonly finalTopK?: number;
}

export const buildScoringConfig = (
  overrides: ScoringConfigOverrides = {},
): ScoringConfig => {
  const thresholds = {
    ...defaultScoringConfig.thresholds,
    ...(overrides.maxCandidatesForRerank !== undefined && {
      maxCandidatesForRerank: overrides.maxCandidatesForRerank,
    }),
    ...(overrides.finalTopK !== undefined && { finalTopK: overrides.finalTopK }),
  };
  return { ...defaultScoringConfig, thresholds };
};
