"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.idParamSchema = exports.updateUserSchema = exports.userQuerySchema = void 0;
const zod_1 = require("zod");
exports.userQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.string().optional(),
        limit: zod_1.z.string().optional(),
        sort: zod_1.z.string().optional(),
        order: zod_1.z.enum(["asc", "desc"]).optional(),
        search: zod_1.z.string().optional(),
    }),
});
exports.updateUserSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().transform(Number) }),
    body: zod_1.z.object({
        full_name: zod_1.z.string().min(1).optional(),
        phone_number: zod_1.z.string().optional(),
        address: zod_1.z.string().optional(),
    }),
});
exports.idParamSchema = zod_1.z.object({
    params: zod_1.z.object({ id: zod_1.z.string().transform(Number) }),
});
