import { Request, Response, NextFunction } from "express";
import { logger } from "@repo/lib/logger";
import { AppError } from "@/shared/error/appError.js";

export function errorHandlerMiddleware(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    return next(err);
  }
  if (err instanceof AppError) {
    logger.warn({
      requestId: req.requestId,
      message: err.message,
      path: req.path,
    });
    return res.status(err.statusCode).error({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.data,
        requestId: req.requestId,
      },
    });
  }

  logger.error({
    requestId: req.requestId,
    message: err.message,
    path: req.path,
  })

  res.status(500).error({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred.",
      requestId: req.requestId,
    },
  })
}
