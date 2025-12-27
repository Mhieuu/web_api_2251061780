"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activeQuerySchema = exports.historyQuerySchema = exports.borrowIdParamSchema = exports.borrowCreateSchema = void 0;
const zod_1 = require("zod");
const intInput = zod_1.z.preprocess((v) => (v === undefined ? undefined : Number(v)), zod_1.z.number().int());
exports.borrowCreateSchema = zod_1.z.object({
    body: zod_1.z.object({
        book_id: intInput.pipe(zod_1.z.number().int().min(1)),
        days_to_borrow: intInput.pipe(zod_1.z.number().int().min(1).max(30)),
    }),
});
exports.borrowIdParamSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().transform(Number) }),
});
exports.historyQuerySchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().transform(Number) }),
    query: zod_1.z.object({
        page: zod_1.z.string().optional(),
        limit: zod_1.z.string().optional(),
        status: zod_1.z.string().optional(),
    }),
});
exports.activeQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.string().optional(),
        limit: zod_1.z.string().optional(),
        status: zod_1.z.string().optional(),
    }),
});
