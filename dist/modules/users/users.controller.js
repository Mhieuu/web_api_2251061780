"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listUsers = listUsers;
exports.getUserById = getUserById;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
const prisma_1 = require("../../utils/prisma");
const pagination_1 = require("../../utils/pagination");
const responses_1 = require("../../utils/responses");
async function listUsers(req, res) {
    const { page, limit, skip } = (0, pagination_1.parsePagination)(req.query);
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const sortField = ["created_at", "full_name", "email"].includes(String(req.query.sort))
        ? String(req.query.sort)
        : "created_at";
    const order = req.query.order === "asc" ? "asc" : "desc";
    const where = search
        ? {
            OR: [
                { email: { contains: search, mode: "insensitive" } },
                { full_name: { contains: search, mode: "insensitive" } },
            ],
        }
        : {};
    const [users, total] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.user.findMany({
            where,
            skip,
            take: limit,
            orderBy: { [sortField]: order },
            select: {
                id: true,
                email: true,
                full_name: true,
                phone_number: true,
                address: true,
                role: true,
                created_at: true,
            },
        }),
        prisma_1.prisma.user.count({ where }),
    ]);
    return (0, responses_1.success)(res, "Users fetched", {
        users,
        pagination: { page, limit, total },
    });
}
async function getUserById(req, res) {
    const id = Number(req.params.id);
    if (!req.user)
        return (0, responses_1.fail)(res, "Unauthorized", 401);
    if (req.user.role !== "ADMIN" && req.user.id !== id) {
        return (0, responses_1.fail)(res, "Forbidden", 403);
    }
    const user = await prisma_1.prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            email: true,
            full_name: true,
            phone_number: true,
            address: true,
            role: true,
            created_at: true,
        },
    });
    if (!user)
        return (0, responses_1.fail)(res, "User not found", 404);
    return (0, responses_1.success)(res, "User fetched", { user });
}
async function updateUser(req, res) {
    const id = Number(req.params.id);
    if (!req.user)
        return (0, responses_1.fail)(res, "Unauthorized", 401);
    const isAdmin = req.user.role === "ADMIN";
    if (!isAdmin && req.user.id !== id) {
        return (0, responses_1.fail)(res, "Forbidden", 403);
    }
    const { full_name, phone_number, address, email, role } = req.body;
    if (!isAdmin && (email || role)) {
        return (0, responses_1.fail)(res, "Forbidden", 403, { role: "Only admin can change email/role" });
    }
    const data = { full_name, phone_number, address };
    if (isAdmin && email)
        data.email = email;
    if (isAdmin && role)
        data.role = role;
    try {
        const user = await prisma_1.prisma.user.update({
            where: { id },
            data,
            select: {
                id: true,
                email: true,
                full_name: true,
                phone_number: true,
                address: true,
                role: true,
                created_at: true,
            },
        });
        return (0, responses_1.success)(res, "User updated", { user });
    }
    catch (err) {
        if (err?.code === "P2025") {
            return (0, responses_1.fail)(res, "User not found", 404);
        }
        if (err?.code === "P2002") {
            return (0, responses_1.fail)(res, "Email already exists", 409);
        }
        throw err;
    }
}
async function deleteUser(req, res) {
    const id = Number(req.params.id);
    const active = await prisma_1.prisma.borrow.count({
        where: { user_id: id, NOT: { status: "RETURNED" } },
    });
    if (active > 0) {
        return (0, responses_1.fail)(res, "Cannot delete user with active borrows", 400);
    }
    try {
        await prisma_1.prisma.user.delete({ where: { id } });
        return (0, responses_1.success)(res, "User deleted", null);
    }
    catch (err) {
        if (err?.code === "P2025") {
            return (0, responses_1.fail)(res, "User not found", 404);
        }
        throw err;
    }
}
