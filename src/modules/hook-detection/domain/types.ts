export interface TranscriptSegment {
  readonly id: string;
  readonly start: number;
  readonly end: number;
  readonly text: string;
  readonly speaker?: string;
}

export interface HookSignals {
  readonly curiosity: number;
  readonly emotion: number;
  readonly controversy: number;
  readonly clarity: number;
  readonly standalone: number;
  readonly storytelling: number;
}

export type HookSignalName = keyof HookSignals;

export interface HookClipCandidate {
  readonly id: string;
  readonly start: number;
  readonly end: number;
  readonly score: number;
  readonly hookText: string;
  readonly title?: string;
  readonly reason: string;
  readonly sourceSegmentIds: string[];
  readonly signals: HookSignals;
}

export const zeroSignals = (): HookSignals => ({
  curiosity: 0,
  emotion: 0,
  controversy: 0,
  clarity: 0,
  standalone: 0,
  storytelling: 0,
});
