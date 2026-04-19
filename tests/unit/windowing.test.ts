import { describe, it, expect } from 'vitest';
import { defaultScoringConfig } from '../../src/modules/hook-detection';
import {
  buildWindows,
  expandWindow,
} from '../../src/modules/hook-detection/domain/windowing';
import { DomainError } from '../../src/shared/errors';
import { podcastTranscript } from '../fixtures/podcast';

describe('windowing', () => {
  it('produces overlapping windows within configured bounds', () => {
    const windows = buildWindows(podcastTranscript, defaultScoringConfig);
    expect(windows.length).toBeGreaterThan(1);

    for (const w of windows) {
      const duration = w.end - w.start;
      expect(duration).toBeGreaterThanOrEqual(defaultScoringConfig.windowing.minSeconds);
      expect(duration).toBeLessThanOrEqual(defaultScoringConfig.windowing.maxSeconds + 0.01);
      expect(w.segments.length).toBeGreaterThan(0);
      expect(w.text.length).toBeGreaterThan(0);
    }

    const starts = windows.map((w) => w.start);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });

  it('returns empty list for empty input', () => {
    expect(buildWindows([], defaultScoringConfig)).toEqual([]);
  });

  it('rejects invalid segments', () => {
    expect(() =>
      buildWindows(
        [{ id: 'x', start: 10, end: 5, text: 'invalid' }],
        defaultScoringConfig,
      ),
    ).toThrow(DomainError);
  });

  it('expandWindow extends boundaries without escaping transcript bounds', () => {
    const [first] = buildWindows(podcastTranscript, defaultScoringConfig);
    expect(first).toBeDefined();

    const expanded = expandWindow(first!, podcastTranscript, defaultScoringConfig);
    expect(expanded.start).toBeLessThanOrEqual(first!.start);
    expect(expanded.end).toBeGreaterThanOrEqual(first!.end);

    const earliest = Math.min(...podcastTranscript.map((s) => s.start));
    const latest = Math.max(...podcastTranscript.map((s) => s.end));
    expect(expanded.start).toBeGreaterThanOrEqual(earliest);
    expect(expanded.end).toBeLessThanOrEqual(latest);
  });
});
