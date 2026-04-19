import { ValidationError } from '../../../shared/errors';
import { clamp, round } from '../../../shared/math';
import { buildRuleBasedCandidates } from '../domain/candidate-pipeline';
import type { ScoringConfig } from '../domain/scoring/config';
import { buildScoringConfig } from '../domain/scoring/config';
import type { HookClipCandidate } from '../domain/types';
import type {
  HookReranker,
  Logger,
  RerankedCandidate,
} from './ports';
import type { DetectHooksInput, DetectHooksOutput } from './types';

export interface DetectHooksDeps {
  readonly config: ScoringConfig;
  readonly reranker: HookReranker;
  readonly logger: Logger;
}

export type DetectHooks = (input: DetectHooksInput) => Promise<DetectHooksOutput>;

/**
 * Factory producing the `detectHooks` use case.
 * Pipeline: guard input -> build rule candidates -> cap -> LLM rerank (with fallback).
 */
export const createDetectHooks = (deps: DetectHooksDeps): DetectHooks => {
  return async (input) => {
    guardInput(input);

    const { reranker, logger } = deps;
    const segments = input.transcriptSegments;

    const config = input.shortsMode
      ? buildScoringConfig({ shortsMode: true })
      : deps.config;

    const candidates = buildRuleBasedCandidates(segments, config);
    logger.info('rule candidates produced', { count: candidates.length });

    if (candidates.length === 0) {
      return { hooks: [], stats: baseStats(segments.length, 0, false) };
    }

    const capped = candidates.slice(0, config.thresholds.maxCandidatesForRerank);
    const limit = resolveLimit(input.maxResults, config);

    try {
      const reranked = await reranker.rerank({
        candidates: capped,
        limit,
        contentType: input.contentType,
      });
      return {
        hooks: applyRerank(capped, reranked, limit),
        stats: baseStats(segments.length, capped.length, true),
      };
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown reranker error';
      logger.warn('reranker failed; using deterministic ranking', { reason });
      return {
        hooks: capped.slice(0, limit),
        stats: {
          ...baseStats(segments.length, capped.length, false),
          rerankerFallbackReason: reason,
        },
      };
    }
  };
};

/**
 * Programmatic guard. Transport-level validation (Zod) is the primary check;
 * this catches mistakes when the use case is called from jobs/other modules.
 */
const guardInput = (input: DetectHooksInput): void => {
  if (!Array.isArray(input.transcriptSegments) || input.transcriptSegments.length === 0) {
    throw new ValidationError('transcriptSegments must be a non-empty array');
  }
  const ids = new Set<string>();
  for (const s of input.transcriptSegments) {
    if (!s.id) throw new ValidationError('segment id is required');
    if (ids.has(s.id)) {
      throw new ValidationError('duplicate segment id', { context: { id: s.id } });
    }
    ids.add(s.id);
  }
};

const resolveLimit = (requested: number | undefined, config: ScoringConfig): number => {
  const ceiling = config.thresholds.maxCandidatesForRerank;
  if (requested === undefined) return config.thresholds.finalTopK;
  return Math.max(1, Math.min(requested, ceiling));
};

const applyRerank = (
  candidates: readonly HookClipCandidate[],
  reranked: readonly RerankedCandidate[],
  limit: number,
): HookClipCandidate[] => {
  if (reranked.length === 0) return [...candidates].slice(0, limit);

  const byId = new Map(candidates.map((c) => [c.id, c]));
  const used = new Set<string>();
  const out: HookClipCandidate[] = [];

  for (const entry of reranked) {
    const original = byId.get(entry.id);
    if (!original) continue;
    used.add(entry.id);
    out.push(mergeWithRerank(original, entry));
    if (out.length >= limit) break;
  }

  if (out.length < limit) {
    for (const c of candidates) {
      if (used.has(c.id)) continue;
      out.push(c);
      if (out.length >= limit) break;
    }
  }
  return out;
};

const mergeWithRerank = (
  original: HookClipCandidate,
  reranked: RerankedCandidate,
): HookClipCandidate => ({
  ...original,
  score: round(clamp(reranked.score, 0, 10), 2),
  signals: reranked.signals,
  reason: reranked.reason || original.reason,
  hookText: reranked.hookText?.trim() || original.hookText,
  title: reranked.title?.trim() || original.title,
});

const baseStats = (
  segmentCount: number,
  candidateCount: number,
  rerankerUsed: boolean,
): DetectHooksOutput['stats'] => ({
  segmentCount,
  candidateCount,
  rerankerUsed,
});
