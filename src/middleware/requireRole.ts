import { NextFunction, Request, Response } from "express";
import { fail } from "../utils/responses";

export function requireRole(roles: Array<string>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return fail(res, "Unauthorized", 401);
    }
    if (!roles.includes(req.user.role)) {
      return fail(res, "Forbidden", 403);
    }
    return next();
  };
}
