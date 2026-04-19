import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '../../shared/errors';

export interface RequestWithValidatedBody<T> extends Request {
  validatedBody: T;
}

export const validateBody =
  <T>(schema: ZodSchema<T>) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new ValidationError('Invalid request body', {
          context: {
            issues: parsed.error.issues.map((i) => ({
              path: i.path.join('.'),
              message: i.message,
            })),
          },
        }),
      );
      return;
    }
    (req as RequestWithValidatedBody<T>).validatedBody = parsed.data;
    next();
  };
