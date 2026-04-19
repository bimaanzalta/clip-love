import { describe, it, expect } from 'vitest';
import { defaultScoringConfig } from '../../src/modules/hook-detection';
import type { HookClipCandidate } from '../../src/modules/hook-detection';
import { mergeCandidates } from '../../src/modules/hook-detection/domain/merging';
import { zeroSignals } from '../../src/modules/hook-detection/domain/types';

const candidate = (
  id: string,
  start: number,
  end: number,
  score: number,
  segments: string[] = [id],
): HookClipCandidate => ({
  id,
  start,
  end,
  score,
  hookText: `hook-${id}`,
  reason: `reason-${id}`,
  sourceSegmentIds: segments,
  signals: zeroSignals(),
});

describe('merging', () => {
  it('merges overlapping candidates and keeps the higher score', () => {
    const merged = mergeCandidates(
      [candidate('a', 10, 30, 6.2, ['s1']), candidate('b', 20, 40, 7.1, ['s2'])],
      defaultScoringConfig,
    );
    expect(merged).toHaveLength(1);
    expect(merged[0]!.score).toBe(7.1);
    expect(merged[0]!.start).toBe(10);
    expect(merged[0]!.end).toBe(40);
    expect(merged[0]!.sourceSegmentIds).toEqual(expect.arrayContaining(['s1', 's2']));
  });

  it('merges adjacent candidates within the configured gap', () => {
    const merged = mergeCandidates(
      [candidate('a', 10, 25, 5), candidate('b', 26, 40, 6)],
      defaultScoringConfig,
    );
    expect(merged).toHaveLength(1);
    expect(merged[0]!.end).toBe(40);
  });

  it('keeps separate candidates when gap is large', () => {
    const merged = mergeCandidates(
      [candidate('a', 10, 25, 5), candidate('b', 60, 80, 6)],
      defaultScoringConfig,
    );
    expect(merged).toHaveLength(2);
  });
});
