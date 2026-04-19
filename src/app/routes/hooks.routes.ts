import { Router } from 'express';
import type { HooksController } from '../controllers/hooks.controller';
import { validateBody } from '../middleware/validate-body';
import { detectHooksRequestSchema } from '../schemas/detect-hooks.schema';

export const createHooksRouter = (controller: HooksController): Router => {
  const router = Router();
  router.post('/detect', validateBody(detectHooksRequestSchema), controller.detect);
  return router;
};
