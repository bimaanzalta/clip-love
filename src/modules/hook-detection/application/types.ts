import type { HookClipCandidate, TranscriptSegment } from '../domain/types';

export interface DetectHooksInput {
  readonly transcriptSegments: readonly TranscriptSegment[];
  readonly contentType?: string;
  readonly maxResults?: number;
  readonly shortsMode?: boolean;
}

export interface DetectHooksOutput {
  readonly hooks: HookClipCandidate[];
  readonly stats: DetectHooksStats;
}

export interface DetectHooksStats {
  readonly segmentCount: number;
  readonly candidateCount: number;
  readonly rerankerUsed: boolean;
  readonly rerankerFallbackReason?: string;
}
