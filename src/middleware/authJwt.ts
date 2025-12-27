import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { fail } from "../utils/responses";

export function authJwt(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return fail(res, "Unauthorized", 401);
  }

  const token = header.substring("Bearer ".length).trim();
  try {
    const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload & {
      id: number;
      email: string;
      role: string;
      full_name?: string;
    };

    req.user = {
      id: Number(payload.id),
      email: payload.email,
      role: payload.role,
      full_name: payload.full_name,
    };
    return next();
  } catch (err) {
    return fail(res, "Invalid token", 401);
  }
}
