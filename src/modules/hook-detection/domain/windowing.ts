import { DomainError } from '../../../shared/errors';
import type { ScoringConfig } from './scoring/config';
import type { TranscriptSegment } from './types';

export interface TranscriptWindow {
  readonly start: number;
  readonly end: number;
  readonly segments: readonly TranscriptSegment[];
  readonly text: string;
}

/**
 * Build overlapping transcript windows. Deliberately simple: sorted pass with
 * a preferred window size and a fixed stride. No NLP-heavy semantic chunking.
 */
export const buildWindows = (
  segments: readonly TranscriptSegment[],
  config: ScoringConfig,
): readonly TranscriptWindow[] => {
  if (segments.length === 0) return [];

  const sorted = sortAndValidate(segments);
  const { minSeconds, maxSeconds, preferredSeconds, strideSeconds } = config.windowing;

  const totalEnd = sorted[sorted.length - 1]!.end;
  const windows: TranscriptWindow[] = [];
  let anchor = sorted[0]!.start;

  while (anchor < totalEnd) {
    const group = collectGroup(sorted, anchor, preferredSeconds, maxSeconds);
    if (group.length > 0) {
      const start = Math.min(group[0]!.start, anchor);
      const end = Math.min(maxEnd(group), anchor + maxSeconds);
      if (end - start >= minSeconds) {
        windows.push(makeWindow(start, end, group));
      }
    }
    anchor += strideSeconds;
  }

  return windows;
};

/**
 * Grow a window slightly in both directions to give the clip room to breathe.
 * Clamped to the transcript's actual bounds.
 */
export const expandWindow = (
  window: TranscriptWindow,
  allSegments: readonly TranscriptSegment[],
  config: ScoringConfig,
): TranscriptWindow => {
  if (allSegments.length === 0) return window;
  const sorted = [...allSegments].sort((a, b) => a.start - b.start);

  const earliest = sorted[0]!.start;
  const latest = sorted[sorted.length - 1]!.end;
  const start = Math.max(earliest, window.start - config.windowing.expandBeforeSeconds);
  const end = Math.min(latest, window.end + config.windowing.expandAfterSeconds);

  const included = sorted.filter((s) => s.end > start && s.start < end);
  return included.length > 0 ? makeWindow(start, end, included) : window;
};

const collectGroup = (
  sorted: readonly TranscriptSegment[],
  anchor: number,
  preferred: number,
  hardMax: number,
): TranscriptSegment[] => {
  const targetEnd = anchor + preferred;
  const hardEnd = anchor + hardMax;
  const group: TranscriptSegment[] = [];

  for (const seg of sorted) {
    if (seg.end <= anchor) continue;
    if (seg.start >= hardEnd) break;
    if (seg.start >= targetEnd && group.length > 0) break;
    group.push(seg);
  }
  return group;
};

const makeWindow = (
  start: number,
  end: number,
  segments: readonly TranscriptSegment[],
): TranscriptWindow => ({
  start,
  end,
  segments,
  text: joinSegments(segments),
});

const joinSegments = (segments: readonly TranscriptSegment[]): string =>
  segments
    .map((s) => (s.speaker ? `${s.speaker}: ${s.text}` : s.text))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

const maxEnd = (segments: readonly TranscriptSegment[]): number =>
  segments.reduce((acc, s) => (s.end > acc ? s.end : acc), 0);

const sortAndValidate = (
  segments: readonly TranscriptSegment[],
): TranscriptSegment[] => {
  for (const seg of segments) {
    if (seg.start < 0) {
      throw new DomainError('Segment start cannot be negative', { context: { id: seg.id } });
    }
    if (seg.end <= seg.start) {
      throw new DomainError('Segment end must be greater than start', {
        context: { id: seg.id },
      });
    }
  }
  return [...segments].sort((a, b) => a.start - b.start);
};
