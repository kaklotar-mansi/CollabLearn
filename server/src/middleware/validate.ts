import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export function validate(schema: ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        }));
        res.status(400).json({
          success: false,
          error: issues[0]?.message || 'Validation error',
          details: issues,
        });
        return;
      }
      next(error);
    }
  };
}

export function validateRequest({
  body,
  query,
  params,
}: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (body) req.body = await body.parseAsync(req.body);
      if (query) req.query = await query.parseAsync(req.query);
      if (params) req.params = await params.parseAsync(req.params);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        }));
        res.status(400).json({
          success: false,
          error: issues[0]?.message || 'Validation error',
          details: issues,
        });
        return;
      }
      next(error);
    }
  };
}

