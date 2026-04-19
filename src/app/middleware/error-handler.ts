import type { ErrorRequestHandler } from 'express';
import { AppError } from '../../shared/errors';
import type { Logger } from '../../modules/hook-detection';

export const createErrorHandler = (logger: Logger): ErrorRequestHandler => {
  return (err, req, res, _next) => {
    if (err instanceof AppError) {
      logger.warn('request failed', {
        code: err.code,
        path: req.path,
        message: err.message,
      });
      res.status(err.httpStatus).json({
        error: { code: err.code, message: err.message, context: err.context },
      });
      return;
    }
    logger.error('unhandled error', {
      path: req.path,
      message: err instanceof Error ? err.message : 'unknown',
    });
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Unexpected error' },
    });
  };
};
