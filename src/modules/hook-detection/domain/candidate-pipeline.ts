import { round } from '../../../shared/math';
import { newCandidateId } from '../../../shared/id';
import { mergeCandidates } from './merging';
import { scoreText } from './scoring/scorer';
import type { ScoringConfig } from './scoring/config';
import type { HookClipCandidate, TranscriptSegment } from './types';
import { buildWindows, expandWindow, type TranscriptWindow } from './windowing';

/**
 * Deterministic pipeline: transcript segments -> rule-scored, merged candidates.
 * No I/O, no LLM. Sorted descending by score.
 */
export const buildRuleBasedCandidates = (
  segments: readonly TranscriptSegment[],
  config: ScoringConfig,
): HookClipCandidate[] => {
  const windows = buildWindows(segments, config);

  const candidates = windows
    .map((w) => scoreWindow(w, segments, config))
    .filter((c) => c.score >= config.thresholds.minCandidateScore);

  return mergeCandidates(candidates, config).sort((a, b) => b.score - a.score);
};

const scoreWindow = (
  window: TranscriptWindow,
  allSegments: readonly TranscriptSegment[],
  config: ScoringConfig,
): HookClipCandidate => {
  const expanded = expandWindow(window, allSegments, config);
  const result = scoreText(
    { text: expanded.text, durationSeconds: expanded.end - expanded.start },
    config,
  );
  return {
    id: newCandidateId(),
    start: round(expanded.start, 3),
    end: round(expanded.end, 3),
    score: result.score,
    hookText: previewText(expanded),
    reason: result.reason,
    sourceSegmentIds: expanded.segments.map((s) => s.id),
    signals: result.signals,
  };
};

/** First 1-2 segments define the clip's opening line. */
const previewText = (window: TranscriptWindow): string => {
  const head = window.segments.slice(0, 2).map((s) => s.text).join(' ').trim();
  return head.length <= 240 ? head : `${head.slice(0, 237)}...`;
};
