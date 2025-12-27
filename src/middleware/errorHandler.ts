import { NextFunction, Request, Response } from "express";
import { fail } from "../utils/responses";

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  const status = typeof err?.status === "number" ? err.status : 500;
  const message = err?.message || "Internal server error";
  const errors = err?.errors;
  if (process.env.NODE_ENV === "development") {
    // eslint-disable-next-line no-console
    console.error(err);
  }
  return fail(res, message, status, errors);
}
