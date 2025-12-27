"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
const roleInput = zod_1.z
    .string()
    .transform((v) => v.toUpperCase())
    .pipe(zod_1.z.enum(["STUDENT", "TEACHER", "ADMIN"]));
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(6),
        full_name: zod_1.z.string().min(1),
        phone_number: zod_1.z.string().optional(),
        address: zod_1.z.string().optional(),
        role: roleInput.optional().default("STUDENT"),
    }),
});
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(6),
    }),
});
