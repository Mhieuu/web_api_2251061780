"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.success = success;
exports.fail = fail;
function success(res, message, data = null, status = 200) {
    return res.status(status).json({ success: true, message, data });
}
function fail(res, message, status = 400, errors) {
    return res.status(status).json({ success: false, message, errors: errors || {} });
}
