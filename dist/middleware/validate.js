"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const zod_1 = require("zod");
const responses_1 = require("../utils/responses");
function validate(schema) {
    return (req, res, next) => {
        try {
            const parsed = schema.parse({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            req.body = parsed.body ?? req.body;
            req.query = parsed.query ?? req.query;
            req.params = parsed.params ?? req.params;
            return next();
        }
        catch (err) {
            if (err instanceof zod_1.ZodError) {
                return (0, responses_1.fail)(res, "Validation error", 400, err.flatten().fieldErrors);
            }
            return next(err);
        }
    };
}
