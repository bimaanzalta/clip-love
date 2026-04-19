import { round } from '../../../shared/math';
import type { ScoringConfig } from './scoring/config';
import type { HookClipCandidate } from './types';

/**
 * Merge overlapping or adjacent candidates to avoid emitting near-duplicates.
 * Keeps the higher-scoring candidate's narrative fields and unions the ranges.
 */
export const mergeCandidates = (
  candidates: readonly HookClipCandidate[],
  config: ScoringConfig,
): HookClipCandidate[] => {
  if (candidates.length === 0) return [];

  const sorted = [...candidates].sort((a, b) => a.start - b.start);
  const out: HookClipCandidate[] = [];

  for (const current of sorted) {
    const last = out[out.length - 1];
    if (last && shouldMerge(last, current, config)) {
      out[out.length - 1] = combine(last, current);
    } else {
      out.push(current);
    }
  }
  return out;
};

const shouldMerge = (
  a: HookClipCandidate,
  b: HookClipCandidate,
  config: ScoringConfig,
): boolean => {
  const overlap = Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start));
  const shortest = Math.min(a.end - a.start, b.end - b.start);
  if (shortest > 0 && overlap / shortest >= config.windowing.mergeOverlapRatio) return true;
  return Math.max(0, b.start - a.end) <= config.windowing.mergeGapSeconds;
};

const combine = (a: HookClipCandidate, b: HookClipCandidate): HookClipCandidate => {
  const primary = a.score >= b.score ? a : b;
  const secondary = primary === a ? b : a;
  return {
    ...primary,
    start: round(Math.min(a.start, b.start), 3),
    end: round(Math.max(a.end, b.end), 3),
    score: round(Math.max(a.score, b.score), 2),
    sourceSegmentIds: unique([...primary.sourceSegmentIds, ...secondary.sourceSegmentIds]),
  };
};

const unique = <T>(items: readonly T[]): T[] => [...new Set(items)];
