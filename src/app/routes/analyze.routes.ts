import { Router } from 'express';
import type { AnalyzeController } from '../controllers/analyze.controller';
import { validateBody } from '../middleware/validate-body';
import { analyzeRequestSchema } from '../schemas/analyze.schema';

export const createAnalyzeRouter = (controller: AnalyzeController): Router => {
  const router = Router();
  router.post('/', validateBody(analyzeRequestSchema), controller.analyze);
  return router;
};
