"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listBookQuerySchema = exports.updateBookSchema = exports.createBookSchema = exports.bookIdParamSchema = void 0;
const zod_1 = require("zod");
exports.bookIdParamSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().transform(Number) }),
});
const intFromInput = zod_1.z.preprocess((v) => (v === undefined ? undefined : Number(v)), zod_1.z.number().int());
exports.createBookSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1),
        author: zod_1.z.string().min(1),
        isbn: zod_1.z.string().min(1),
        category: zod_1.z.enum(["NOVEL", "SCIENCE", "HISTORY", "TECHNOLOGY"]),
        description: zod_1.z.string().optional(),
        total_copies: intFromInput.pipe(zod_1.z.number().int().min(1)),
        published_year: intFromInput.pipe(zod_1.z.number().int()).optional(),
        publisher: zod_1.z.string().optional(),
    }),
});
exports.updateBookSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().transform(Number) }),
    body: zod_1.z.object({
        title: zod_1.z.string().min(1).optional(),
        author: zod_1.z.string().min(1).optional(),
        isbn: zod_1.z.string().min(1).optional(),
        category: zod_1.z.enum(["NOVEL", "SCIENCE", "HISTORY", "TECHNOLOGY"]).optional(),
        description: zod_1.z.string().optional(),
        total_copies: intFromInput.pipe(zod_1.z.number().int().min(0)).optional(),
        published_year: intFromInput.pipe(zod_1.z.number().int()).optional(),
        publisher: zod_1.z.string().optional(),
    }),
});
exports.listBookQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.string().optional(),
        limit: zod_1.z.string().optional(),
        sort: zod_1.z.string().optional(),
        order: zod_1.z.enum(["asc", "desc"]).optional(),
        search: zod_1.z.string().optional(),
        category: zod_1.z.string().optional(),
        available_only: zod_1.z.string().optional(),
        author: zod_1.z.string().optional(),
        q: zod_1.z.string().optional(),
    }),
});
