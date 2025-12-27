import { Response } from "express";

type Data = Record<string, unknown> | Array<unknown> | null;

type ErrorBag = Record<string, string | string[]>;

export function success(res: Response, message: string, data: Data = null, status = 200) {
  return res.status(status).json({ success: true, message, data });
}

export function fail(res: Response, message: string, status = 400, errors?: ErrorBag) {
  return res.status(status).json({ success: false, message, errors: errors || {} });
}
