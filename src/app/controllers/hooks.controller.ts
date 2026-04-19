import type { Request, Response, NextFunction } from 'express';
import type { DetectHooks } from '../../modules/hook-detection';
import type { RequestWithValidatedBody } from '../middleware/validate-body';
import type { DetectHooksRequest } from '../schemas/detect-hooks.schema';

/**
 * Thin HTTP adapter. No business logic here.
 */
export const createHooksController = (detectHooks: DetectHooks) => ({
  detect: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = (req as RequestWithValidatedBody<DetectHooksRequest>).validatedBody;
      const result = await detectHooks({
        transcriptSegments: body.transcriptSegments,
        contentType: body.contentType,
        maxResults: body.maxResults,
      });
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  },
});

export type HooksController = ReturnType<typeof createHooksController>;
