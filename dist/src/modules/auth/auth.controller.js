"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.me = me;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../../config/env");
const prisma_1 = require("../../utils/prisma");
const responses_1 = require("../../utils/responses");
const password_1 = require("../../utils/password");
async function register(req, res) {
    const { email, password, full_name, phone_number, address } = req.body;
    const roleValue = (req.body.role || "STUDENT").toUpperCase();
    const existing = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (existing) {
        return (0, responses_1.fail)(res, "Email already exists", 409);
    }
    const passwordHash = await (0, password_1.hashPassword)(password);
    const user = await prisma_1.prisma.user.create({
        data: {
            email,
            password: passwordHash,
            full_name,
            phone_number,
            address,
            role: roleValue,
        },
    });
    const { password: _pw, ...safeUser } = user;
    return (0, responses_1.success)(res, "User registered successfully", { user: safeUser }, 201);
}
async function login(req, res) {
    const { email, password } = req.body;
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user) {
        return (0, responses_1.fail)(res, "Invalid email or password", 401);
    }
    const valid = await (0, password_1.verifyPassword)(password, user.password);
    if (!valid) {
        return (0, responses_1.fail)(res, "Invalid email or password", 401);
    }
    const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role, full_name: user.full_name }, env_1.env.jwtSecret, { expiresIn: env_1.env.jwtExpiresIn });
    const { password: _pw, ...safeUser } = user;
    return (0, responses_1.success)(res, "Login successful", { token, user: safeUser });
}
async function me(req, res) {
    if (!req.user) {
        return (0, responses_1.fail)(res, "Unauthorized", 401);
    }
    const user = await prisma_1.prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
        return (0, responses_1.fail)(res, "User not found", 404);
    }
    const { password: _pw, ...safeUser } = user;
    return (0, responses_1.success)(res, "Current user", { user: safeUser });
}
