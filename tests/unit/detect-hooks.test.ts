import { describe, it, expect } from 'vitest';
import {
  createDetectHooks,
  defaultScoringConfig,
  type DetectHooks,
} from '../../src/modules/hook-detection';
import { ValidationError } from '../../src/shared/errors';
import { createFakeReranker } from '../fakes/fake-reranker';
import { silentLogger } from '../fakes/silent-logger';
import { podcastTranscript } from '../fixtures/podcast';
import { interviewTranscript } from '../fixtures/interview';
import { emotionalTranscript } from '../fixtures/emotional';
import { boringTranscript } from '../fixtures/boring';

const makeUseCase = (reranker = createFakeReranker()): DetectHooks =>
  createDetectHooks({
    config: defaultScoringConfig,
    reranker,
    logger: silentLogger,
  });

describe('detectHooks use case', () => {
  it('detects hooks in a podcast-style transcript', async () => {
    const detect = makeUseCase();
    const result = await detect({ transcriptSegments: podcastTranscript });

    expect(result.hooks.length).toBeGreaterThan(0);
    expect(result.stats.rerankerUsed).toBe(true);

    for (const hook of result.hooks) {
      expect(hook.end).toBeGreaterThan(hook.start);
      expect(hook.sourceSegmentIds.length).toBeGreaterThan(0);
      expect(hook.score).toBeGreaterThanOrEqual(0);
      expect(hook.score).toBeLessThanOrEqual(10);
    }
  });

  it('detects hooks in an interview transcript', async () => {
    const detect = makeUseCase();
    const result = await detect({ transcriptSegments: interviewTranscript });
    expect(result.hooks.length).toBeGreaterThan(0);
  });

  it('detects hooks in an emotional storytelling transcript', async () => {
    const detect = makeUseCase();
    const result = await detect({ transcriptSegments: emotionalTranscript });
    expect(result.hooks.length).toBeGreaterThan(0);
    const { emotion, storytelling } = result.hooks[0]!.signals;
    expect(emotion + storytelling).toBeGreaterThan(0);
  });

  it('returns no hooks for a low-signal boring transcript', async () => {
    const detect = makeUseCase();
    const result = await detect({ transcriptSegments: boringTranscript });
    expect(result.hooks.length).toBe(0);
  });

  it('falls back to deterministic ranking when reranker throws', async () => {
    const throwing = createFakeReranker({ mode: 'throw', error: new Error('LLM unavailable') });
    const detect = makeUseCase(throwing);
    const result = await detect({ transcriptSegments: podcastTranscript });

    expect(result.stats.rerankerUsed).toBe(false);
    expect(result.stats.rerankerFallbackReason).toBe('LLM unavailable');
    expect(result.hooks.length).toBeGreaterThan(0);

    const scores = result.hooks.map((h) => h.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it('only uses candidate ids returned by the reranker', async () => {
    const reranker = createFakeReranker({ mode: 'reverse' });
    const detect = makeUseCase(reranker);
    const result = await detect({ transcriptSegments: interviewTranscript });

    expect(reranker.calls.length).toBe(1);
    const sentIds = new Set(reranker.calls[0]!.candidates.map((c) => c.id));
    for (const hook of result.hooks) {
      expect(sentIds.has(hook.id)).toBe(true);
    }
  });

  it('respects maxResults', async () => {
    const detect = makeUseCase();
    const result = await detect({
      transcriptSegments: podcastTranscript,
      maxResults: 2,
    });
    expect(result.hooks.length).toBeLessThanOrEqual(2);
  });

  it('rejects empty transcripts', async () => {
    const detect = makeUseCase();
    await expect(detect({ transcriptSegments: [] })).rejects.toBeInstanceOf(ValidationError);
  });

  it('rejects duplicate segment ids', async () => {
    const detect = makeUseCase();
    await expect(
      detect({
        transcriptSegments: [
          { id: 'dup', start: 0, end: 10, text: 'one' },
          { id: 'dup', start: 10, end: 20, text: 'two' },
        ],
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});
