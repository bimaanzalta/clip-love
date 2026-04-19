import { Router } from 'express';
import type { ClipExportController } from '../controllers/clip-export.controller';
import { validateBody } from '../middleware/validate-body';
import { clipExportRequestSchema } from '../schemas/clip-export.schema';

export const createClipExportRouter = (controller: ClipExportController): Router => {
  const router = Router();
  router.post('/', validateBody(clipExportRequestSchema), controller.exportClips);
  return router;
};
