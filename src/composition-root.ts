import type { ErrorRequestHandler, Router } from 'express';
import type { AppEnv } from './config/env';
import {
  buildScoringConfig,
  createConsoleLogger,
  createDetectHooks,
  createOpenRouterReranker,
  type DetectHooks,
  type HookReranker,
  type Logger,
} from './modules/hook-detection';
import { createHooksController } from './app/controllers/hooks.controller';
import { createHooksRouter } from './app/routes/hooks.routes';
import { createAnalyzeController } from './app/controllers/analyze.controller';
import { createAnalyzeRouter } from './app/routes/analyze.routes';
import { createClipExportController } from './app/controllers/clip-export.controller';
import { createClipExportRouter } from './app/routes/clip-export.routes';
import { createErrorHandler } from './app/middleware/error-handler';

export interface Container {
  readonly logger: Logger;
  readonly reranker: HookReranker;
  readonly detectHooks: DetectHooks;
  readonly hooksRouter: Router;
  readonly analyzeRouter: Router;
  readonly clipExportRouter: Router;
  readonly errorHandler: ErrorRequestHandler;
}

/**
 * Manual dependency injection. Explicit wiring is easier to follow — and to
 * replace — than reflection-based DI for a small surface area.
 *
 * Extending later:
 *   - Swap reranker: implement HookReranker, substitute here.
 *   - Add storage: construct a repository adapter here, inject into use cases.
 *   - Add jobs: wrap detectHooks in a queue consumer here.
 */
export const buildContainer = (env: AppEnv): Container => {
  const logger = createConsoleLogger({
    level: env.LOG_LEVEL,
    namespace: 'hook-detection',
  });

  const config = buildScoringConfig({
    maxCandidatesForRerank: env.HOOK_MAX_CANDIDATES,
    finalTopK: env.HOOK_FINAL_TOP_K,
  });

  const reranker = createOpenRouterReranker(
    {
      apiKey: env.OPENROUTER_API_KEY,
      baseUrl: env.OPENROUTER_BASE_URL,
      model: env.OPENROUTER_MODEL,
      timeoutMs: env.OPENROUTER_TIMEOUT_MS,
      httpReferer: env.OPENROUTER_HTTP_REFERER,
      appTitle: env.OPENROUTER_APP_TITLE,
    },
    logger,
  );

  const detectHooks = createDetectHooks({ config, reranker, logger });
  const hooksRouter = createHooksRouter(createHooksController(detectHooks));
  const analyzeRouter = createAnalyzeRouter(createAnalyzeController(detectHooks));
  const clipExportRouter = createClipExportRouter(createClipExportController(logger));
  const errorHandler = createErrorHandler(logger);

  return { logger, reranker, detectHooks, hooksRouter, analyzeRouter, clipExportRouter, errorHandler };
};
