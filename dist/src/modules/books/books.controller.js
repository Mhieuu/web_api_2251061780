"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listBooks = listBooks;
exports.getBookById = getBookById;
exports.createBook = createBook;
exports.updateBook = updateBook;
exports.deleteBook = deleteBook;
exports.advancedSearch = advancedSearch;
const prisma_1 = require("../../utils/prisma");
const pagination_1 = require("../../utils/pagination");
const responses_1 = require("../../utils/responses");
const sortable = new Set(["created_at", "title", "author", "published_year"]);
async function listBooks(req, res) {
    const { page, limit, skip } = (0, pagination_1.parsePagination)(req.query);
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const sortField = sortable.has(String(req.query.sort)) ? String(req.query.sort) : "created_at";
    const order = req.query.order === "asc" ? "asc" : "desc";
    const where = {};
    if (category)
        where.category = category;
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { author: { contains: search, mode: "insensitive" } },
            { isbn: { contains: search, mode: "insensitive" } },
        ];
    }
    const [books, total] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.book.findMany({
            where,
            skip,
            take: limit,
            orderBy: { [sortField]: order },
        }),
        prisma_1.prisma.book.count({ where }),
    ]);
    return (0, responses_1.success)(res, "Books fetched", { books, pagination: { page, limit, total } });
}
async function getBookById(req, res) {
    const id = Number(req.params.id);
    const book = await prisma_1.prisma.book.findUnique({ where: { id } });
    if (!book)
        return (0, responses_1.fail)(res, "Book not found", 404);
    return (0, responses_1.success)(res, "Book fetched", { book });
}
async function createBook(req, res) {
    const { title, author, isbn, category, description, total_copies, published_year, publisher } = req.body;
    try {
        const book = await prisma_1.prisma.book.create({
            data: {
                title,
                author,
                isbn,
                category,
                description,
                total_copies,
                available_copies: total_copies,
                published_year,
                publisher,
            },
        });
        return (0, responses_1.success)(res, "Book created", { book }, 201);
    }
    catch (err) {
        if (err?.code === "P2002") {
            return (0, responses_1.fail)(res, "ISBN already exists", 409);
        }
        throw err;
    }
}
async function updateBook(req, res) {
    const id = Number(req.params.id);
    const input = req.body;
    const current = await prisma_1.prisma.book.findUnique({ where: { id } });
    if (!current)
        return (0, responses_1.fail)(res, "Book not found", 404);
    const data = { ...input };
    if (typeof input.total_copies === "number") {
        const delta = input.total_copies - current.total_copies;
        const newAvailable = current.available_copies + delta;
        if (newAvailable < 0) {
            return (0, responses_1.fail)(res, "available_copies cannot be negative", 400);
        }
        data.available_copies = newAvailable;
    }
    try {
        const book = await prisma_1.prisma.book.update({ where: { id }, data });
        return (0, responses_1.success)(res, "Book updated", { book });
    }
    catch (err) {
        if (err?.code === "P2002") {
            return (0, responses_1.fail)(res, "ISBN already exists", 409);
        }
        throw err;
    }
}
async function deleteBook(req, res) {
    const id = Number(req.params.id);
    const active = await prisma_1.prisma.borrow.count({ where: { book_id: id, NOT: { status: "RETURNED" } } });
    if (active > 0) {
        return (0, responses_1.fail)(res, "Cannot delete book with active borrows", 400);
    }
    try {
        await prisma_1.prisma.book.delete({ where: { id } });
        return (0, responses_1.success)(res, "Book deleted", null);
    }
    catch (err) {
        if (err?.code === "P2025") {
            return (0, responses_1.fail)(res, "Book not found", 404);
        }
        throw err;
    }
}
async function advancedSearch(req, res) {
    const { page, limit, skip } = (0, pagination_1.parsePagination)(req.query);
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const author = typeof req.query.author === "string" ? req.query.author : undefined;
    const availableOnly = String(req.query.available_only).toLowerCase() === "true";
    const where = {};
    if (q) {
        where.OR = [
            { title: { contains: q, mode: "insensitive" } },
            { author: { contains: q, mode: "insensitive" } },
            { isbn: { contains: q, mode: "insensitive" } },
        ];
    }
    if (category)
        where.category = category;
    if (author)
        where.author = { contains: author, mode: "insensitive" };
    if (availableOnly)
        where.available_copies = { gt: 0 };
    const [books, total] = await prisma_1.prisma.$transaction([
        prisma_1.prisma.book.findMany({ where, skip, take: limit, orderBy: { created_at: "desc" } }),
        prisma_1.prisma.book.count({ where }),
    ]);
    return (0, responses_1.success)(res, "Books filtered", { books, pagination: { page, limit, total } });
}
