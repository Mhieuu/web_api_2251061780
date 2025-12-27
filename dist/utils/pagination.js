"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parsePagination = parsePagination;
function parsePagination(query, defaults = { page: 1, limit: 10 }) {
    const page = Math.max(parseInt(query.page, 10) || defaults.page, 1);
    const limit = Math.max(Math.min(parseInt(query.limit, 10) || defaults.limit, 50), 1);
    const skip = (page - 1) * limit;
    return { page, limit, skip };
}
