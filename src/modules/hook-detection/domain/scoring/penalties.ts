import { clamp } from '../../../../shared/math';
import {
  anyRegexMatch,
  countRegexHits,
  wordsPerSecond,
} from '../../../../shared/text';
import {
  pronounLeadPatterns,
  vagueReferencePatterns,
  weakWordingPatterns,
} from './dictionaries';
import type { ScoringConfig } from './config';

export interface PenaltyResult {
  readonly amount: number;
  readonly reasons: string[];
}

export interface PenaltyContext {
  readonly text: string;
  readonly durationSeconds: number;
  readonly config: ScoringConfig;
}

interface PenaltyRule {
  readonly reason: string;
  /** Returns a 0..1 severity; the rule's configured max is then multiplied in. */
  readonly severity: (ctx: PenaltyContext) => number;
  readonly max: (config: ScoringConfig) => number;
}

const rules: readonly PenaltyRule[] = [
  {
    reason: 'vague back-references',
    severity: ({ text }) => clamp(countRegexHits(text, vagueReferencePatterns) / 2, 0, 1),
    max: (c) => c.penalties.vagueContext,
  },
  {
    reason: 'opens with an unclear pronoun',
    severity: ({ text }) => (anyRegexMatch(text, pronounLeadPatterns) ? 1 : 0),
    max: (c) => c.penalties.pronounLead,
  },
  {
    reason: 'weak or filler wording',
    severity: ({ text }) => clamp(countRegexHits(text, weakWordingPatterns) / 3, 0, 1),
    max: (c) => c.penalties.weakWording,
  },
  {
    reason: 'low information density',
    severity: ({ text, durationSeconds, config }) => {
      const wps = wordsPerSecond(text, durationSeconds);
      return wps > 0 && wps < config.thresholds.minWordsPerSecond ? 1 : 0;
    },
    max: (c) => c.penalties.lowDensity,
  },
];

export const computePenalties = (ctx: PenaltyContext): PenaltyResult => {
  let amount = 0;
  const reasons: string[] = [];
  for (const rule of rules) {
    const severity = rule.severity(ctx);
    if (severity <= 0) continue;
    amount += severity * rule.max(ctx.config);
    reasons.push(rule.reason);
  }
  return { amount, reasons };
};
