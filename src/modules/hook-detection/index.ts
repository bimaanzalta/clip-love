/**
 * Public surface of the hook-detection module.
 *
 * Other modules (clip export, subtitle generation, background jobs, storage)
 * should import from this barrel only — not from deep internal paths.
 */

// Public types (stable contract)
export type {
  TranscriptSegment,
  HookClipCandidate,
  HookSignals,
  HookSignalName,
} from './domain/types';

// Application types
export type {
  DetectHooksInput,
  DetectHooksOutput,
  DetectHooksStats,
} from './application/types';

// Use case factory
export { createDetectHooks } from './application/detect-hooks';
export type { DetectHooks, DetectHooksDeps } from './application/detect-hooks';

// Ports for swapping providers / loggers
export type {
  HookReranker,
  RerankRequest,
  RerankedCandidate,
  Logger,
  LogLevel,
} from './application/ports';

// Scoring config (tuning surface)
export {
  buildScoringConfig,
  defaultScoringConfig,
} from './domain/scoring/config';
export type {
  ScoringConfig,
  ScoringConfigOverrides,
} from './domain/scoring/config';

// Default infrastructure implementations (optional to use)
export { createOpenRouterReranker } from './infrastructure/llm/openrouter-reranker';
export type { OpenRouterConfig } from './infrastructure/llm/openrouter-reranker';
export { createConsoleLogger } from './infrastructure/console-logger';
