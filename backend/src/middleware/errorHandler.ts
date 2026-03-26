import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // ─── Zod validation errors ─────────────────────────────────────────────────
  if (err instanceof ZodError) {
    res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // ─── Prisma known request errors ──────────────────────────────────────────
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      // Unique constraint violation
      const target = (err.meta?.target as string[]) ?? ['field'];
      res.status(409).json({
        code: 'CONFLICT',
        message: `A record with this ${target.join(', ')} already exists`,
      });
      return;
    }
    if (err.code === 'P2025') {
      // Record not found
      res.status(404).json({
        code: 'NOT_FOUND',
        message: 'Record not found',
      });
      return;
    }
    res.status(400).json({
      code: 'DATABASE_ERROR',
      message: err.message,
    });
    return;
  }

  // ─── Prisma validation errors ──────────────────────────────────────────────
  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({
      code: 'DATABASE_VALIDATION_ERROR',
      message: 'Invalid data provided',
    });
    return;
  }

  // ─── Custom app errors ─────────────────────────────────────────────────────
  if (err.statusCode) {
    res.status(err.statusCode).json({
      code: err.code ?? 'ERROR',
      message: err.message,
    });
    return;
  }

  // ─── Generic 500 ──────────────────────────────────────────────────────────
  console.error('[ErrorHandler]', err);
  res.status(500).json({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred',
  });
}

export function createError(
  message: string,
  statusCode: number,
  code?: string
): AppError {
  const err: AppError = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}
