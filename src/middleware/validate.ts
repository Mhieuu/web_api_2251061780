import { NextFunction, Request, Response } from "express";
import { ZodError, ZodSchema } from "zod";
import { fail } from "../utils/responses";

// Express 5 makes req.query/params read-only. Use Object.assign instead of reassigning the property.
export function validate(schema: ZodSchema<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      if (parsed.body) Object.assign(req.body, parsed.body);
      if (parsed.query) Object.assign(req.query as any, parsed.query);
      if (parsed.params) Object.assign(req.params, parsed.params);

      (req as any).validated = parsed; // optional access to parsed values
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        return fail(res, "Validation error", 400, err.flatten().fieldErrors);
      }
      return next(err);
    }
  };
}
