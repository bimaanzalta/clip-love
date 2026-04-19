import { clamp, round, weightedAverage } from '../../../../shared/math';
import type { HookSignalName, HookSignals } from '../types';
import { zeroSignals } from '../types';
import type { ScoringConfig } from './config';
import { evaluateSignals } from './signals';
import { computePenalties, type PenaltyResult } from './penalties';

export interface ScoreInput {
  readonly text: string;
  readonly durationSeconds: number;
}

export interface ScoreResult {
  readonly signals: HookSignals;
  readonly penalties: PenaltyResult;
  readonly score: number;
  readonly reason: string;
}

const SIGNAL_NAMES = [
  'curiosity',
  'emotion',
  'controversy',
  'clarity',
  'standalone',
  'storytelling',
] as const satisfies readonly HookSignalName[];

/**
 * Pure, deterministic rule-based scoring. Given text + duration + config,
 * always returns the same result.
 */
export const scoreText = (
  input: ScoreInput,
  config: ScoringConfig,
): ScoreResult => {
  const text = input.text.trim();
  if (!text) {
    return {
      signals: zeroSignals(),
      penalties: { amount: 0, reasons: ['empty window'] },
      score: 0,
      reason: 'Empty window',
    };
  }

  const ctx = {
    text,
    durationSeconds: Math.max(1, input.durationSeconds),
    config,
  };

  const signals = evaluateSignals(ctx);
  const weights = config.signalWeights;

  const combined = weightedAverage(
    SIGNAL_NAMES.map((name) => ({
      value: signals[name],
      weight: weights[name],
    })),
  );

  const penalties = computePenalties(ctx);
  const finalScore = clamp(combined * 10 - penalties.amount, 0, 10);

  return {
    signals: roundSignals(signals),
    penalties,
    score: round(finalScore, 2),
    reason: summarize(signals, penalties.reasons),
  };
};

const roundSignals = (signals: HookSignals): HookSignals => {
  const rounded = {} as Record<HookSignalName, number>;
  for (const name of SIGNAL_NAMES) rounded[name] = round(signals[name], 3);
  return rounded as HookSignals;
};

const summarize = (signals: HookSignals, penaltyReasons: readonly string[]): string => {
  const strong = SIGNAL_NAMES.filter((name) => signals[name] >= 0.5);
  const parts = [strong.length > 0 ? `strong ${strong.join(', ')}` : 'moderate signals'];
  if (penaltyReasons.length > 0) parts.push(`concerns: ${penaltyReasons.join('; ')}`);
  return parts.join(' — ');
};
