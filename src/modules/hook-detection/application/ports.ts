import type { HookClipCandidate, HookSignals } from '../domain/types';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface Logger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

export interface RerankRequest {
  readonly candidates: readonly HookClipCandidate[];
  readonly limit: number;
  readonly contentType?: string;
}

export interface RerankedCandidate {
  readonly id: string;
  readonly score: number;
  readonly signals: HookSignals;
  readonly reason: string;
  readonly hookText?: string;
  readonly title?: string;
}

/**
 * LLM reranking port. Implementations MUST only reference candidate ids that
 * were provided in the request. They MUST NOT invent new clips or timestamps.
 * Implementations should throw on any failure so the use case can fall back.
 */
export interface HookReranker {
  rerank(request: RerankRequest): Promise<RerankedCandidate[]>;
}
