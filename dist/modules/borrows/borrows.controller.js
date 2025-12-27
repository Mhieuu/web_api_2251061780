"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.borrowBook = borrowBook;
exports.returnBook = returnBook;
exports.userBorrowHistory = userBorrowHistory;
exports.bookBorrowHistory = bookBorrowHistory;
exports.activeBorrows = activeBorrows;
const prisma_1 = require("../../utils/prisma");
const pagination_1 = require("../../utils/pagination");
const responses_1 = require("../../utils/responses");
const allowedStatuses = ["PENDING", "BORROWED", "RETURNED", "OVERDUE"];
function parseStatusFilter(value) {
    if (!value)
        return undefined;
    const raw = Array.isArray(value) ? value.join(",") : value;
    const tokens = raw
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter((s) => allowedStatuses.includes(s));
    return tokens.length ? tokens : undefined;
}
async function borrowBook(req, res) {
    if (!req.user)
        return (0, responses_1.fail)(res, "Unauthorized", 401);
    const userId = req.user.id;
    const { book_id, days_to_borrow } = req.body;
    const book = await prisma_1.prisma.book.findUnique({ where: { id: book_id } });
    if (!book)
        return (0, responses_1.fail)(res, "Book not found", 404);
    if (book.available_copies <= 0)
        return (0, responses_1.fail)(res, "No available copies", 400);
    const activeCount = await prisma_1.prisma.borrow.count({ where: { user_id: userId, NOT: { status: "RETURNED" } } });
    if (activeCount >= 5)
        return (0, responses_1.fail)(res, "User has reached active borrow limit", 400);
    const sameActive = await prisma_1.prisma.borrow.findFirst({
        where: { user_id: userId, book_id, NOT: { status: "RETURNED" } },
    });
    if (sameActive)
        return (0, responses_1.fail)(res, "User already borrowed this book", 400);
    const borrowDate = new Date();
    const dueDate = new Date(borrowDate);
    dueDate.setDate(dueDate.getDate() + days_to_borrow);
    const borrow = await prisma_1.prisma.$transaction(async (tx) => {
        const updatedBook = await tx.book.update({
            where: { id: book_id },
            data: { available_copies: { decrement: 1 } },
        });
        if (updatedBook.available_copies < 0) {
            throw Object.assign(new Error("No available copies"), { status: 400 });
        }
        return tx.borrow.create({
            data: {
                user_id: userId,
                book_id,
                borrow_date: borrowDate,
                due_date: dueDate,
                status: "BORROWED",
            },
            include: { book: true, user: true },
        });
    });
    return (0, responses_1.success)(res, "Book borrowed successfully", { borrow }, 201);
}
async function returnBook(req, res) {
    if (!req.user)
        return (0, responses_1.fail)(res, "Unauthorized", 401);
    const id = Number(req.params.id);
    const borrow = await prisma_1.prisma.borrow.findUnique({ where: { id }, include: { book: true } });
    if (!borrow)
        return (0, responses_1.fail)(res, "Borrow record not found", 404);
    const isAdmin = req.user.role === "ADMIN";
    if (!isAdmin && borrow.user_id !== req.user.id)
        return (0, responses_1.fail)(res, "Forbidden", 403);
    if (borrow.status === "RETURNED")
        return (0, responses_1.fail)(res, "Borrow already returned", 400);
    const updated = await prisma_1.prisma.$transaction(async (tx) => {
        const updatedBorrow = await tx.borrow.update({
            where: { id },
            data: { status: "RETURNED", return_date: new Date() },
            include: { book: true, user: true },
        });
        const afterInc = await tx.book.update({
            where: { id: borrow.book_id },
            data: { available_copies: { increment: 1 } },
        });
        if (afterInc.available_copies > afterInc.total_copies) {
            await tx.book.update({
                where: { id: borrow.book_id },
                data: { available_copies: afterInc.total_copies },
            });
        }
        return updatedBorrow;
    });
    return (0, responses_1.success)(res, "Book returned", { borrow: updated });
}
async function userBorrowHistory(req, res) {
    if (!req.user)
        return (0, responses_1.fail)(res, "Unauthorized", 401);
    const userId = Number(req.params.id);
    const isAdmin = req.user.role === "ADMIN";
    if (!isAdmin && req.user.id !== userId)
        return (0, responses_1.fail)(res, "Forbidden", 403);
    const { page, limit, skip } = (0, pagination_1.parsePagination)(req.query);
    const statuses = parseStatusFilter(req.query.status);
    const where = { user_id: userId };
    if (statuses)
        where.status = { in: statuses };
    const [borrows, total] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.borrow.findMany({
            where,
            skip,
            take: limit,
            orderBy: { borrow_date: "desc" },
            include: { book: true },
        }),
        prisma_1.prisma.borrow.count({ where }),
    ]);
    return (0, responses_1.success)(res, "Borrow history fetched", { borrows, pagination: { page, limit, total } });
}
async function bookBorrowHistory(req, res) {
    const bookId = Number(req.params.id);
    const { page, limit, skip } = (0, pagination_1.parsePagination)(req.query);
    const statuses = parseStatusFilter(req.query.status);
    const where = { book_id: bookId };
    if (statuses)
        where.status = { in: statuses };
    const [borrows, total] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.borrow.findMany({
            where,
            skip,
            take: limit,
            orderBy: { borrow_date: "desc" },
            include: { user: true },
        }),
        prisma_1.prisma.borrow.count({ where }),
    ]);
    return (0, responses_1.success)(res, "Book borrow history fetched", { borrows, pagination: { page, limit, total } });
}
async function activeBorrows(req, res) {
    if (!req.user)
        return (0, responses_1.fail)(res, "Unauthorized", 401);
    const isAdmin = req.user.role === "ADMIN";
    const { page, limit, skip } = (0, pagination_1.parsePagination)(req.query);
    const statuses = parseStatusFilter(req.query.status) || ["BORROWED", "OVERDUE"];
    const where = { status: { in: statuses } };
    if (!isAdmin)
        where.user_id = req.user.id;
    const now = new Date();
    const [borrows, total] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.borrow.findMany({
            where,
            skip,
            take: limit,
            orderBy: { borrow_date: "desc" },
            include: { user: true, book: true },
        }),
        prisma_1.prisma.borrow.count({ where }),
    ]);
    const mapped = borrows.map((b) => ({
        ...b,
        is_overdue: b.status !== "RETURNED" && b.due_date < now,
    }));
    return (0, responses_1.success)(res, "Active borrows fetched", { borrows: mapped, pagination: { page, limit, total } });
}
