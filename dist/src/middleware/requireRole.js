"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = requireRole;
const responses_1 = require("../utils/responses");
function requireRole(roles) {
    return (req, res, next) => {
        if (!req.user) {
            return (0, responses_1.fail)(res, "Unauthorized", 401);
        }
        if (!roles.includes(req.user.role)) {
            return (0, responses_1.fail)(res, "Forbidden", 403);
        }
        return next();
    };
}
