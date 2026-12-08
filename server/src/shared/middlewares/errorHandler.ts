import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../errors/AppError.js";
import { logger } from "../../infrastructure/logger/logger.js";

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(AppError.notFound("Route not found"));
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Error Normalization
  let appErr: AppError;

  if (err instanceof AppError) {
    appErr = err;
  } else if (err?.type === "entity.parse.failed") {
    appErr = AppError.badRequest("Invalid JSON");
  } else if (err?.type === "entity.too.large") {
    appErr = AppError.payloadTooLarge();
  } else {
    appErr = AppError.serverError("Something went wrong", err);
  }

  if (appErr.statusCode >= 500) {
    logger.error(
      {
        err,
        path: req.path,
        method: req.method,
        statusCode: appErr.statusCode,
      },
      "request failed",
    );
  } else {
    logger.warn(
      {
        path: req.path,
        method: req.method,
        statusCode: appErr.statusCode,
        reason: appErr.message,
      },
      "client error",
    );
  }

  const message =
    appErr.statusCode < 500 ? appErr.message : "Something went wrong";

  res.status(appErr.statusCode).json({
    status: "error",
    message,
  });
};
