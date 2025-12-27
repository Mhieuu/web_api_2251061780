"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authJwt = authJwt;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const responses_1 = require("../utils/responses");
function authJwt(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return (0, responses_1.fail)(res, "Unauthorized", 401);
    }
    const token = header.substring("Bearer ".length).trim();
    try {
        const payload = jsonwebtoken_1.default.verify(token, env_1.env.jwtSecret);
        req.user = {
            id: Number(payload.id),
            email: payload.email,
            role: payload.role,
            full_name: payload.full_name,
        };
        return next();
    }
    catch (err) {
        return (0, responses_1.fail)(res, "Invalid token", 401);
    }
}
