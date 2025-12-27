"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const responses_1 = require("../utils/responses");
function errorHandler(err, req, res, _next) {
    const status = typeof err?.status === "number" ? err.status : 500;
    const message = err?.message || "Internal server error";
    const errors = err?.errors;
    if (process.env.NODE_ENV === "development") {
        // eslint-disable-next-line no-console
        console.error(err);
    }
    return (0, responses_1.fail)(res, message, status, errors);
}
