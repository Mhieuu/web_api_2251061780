"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const password_1 = require("../src/utils/password");
const prisma = new client_1.PrismaClient();
async function main() {
    await prisma.borrow.deleteMany();
    await prisma.book.deleteMany();
    await prisma.user.deleteMany();
    const password = await (0, password_1.hashPassword)("Password123!");
    const users = await Promise.all([
        prisma.user.create({ data: { email: "admin1@example.com", password, full_name: "Admin One", role: "ADMIN" } }),
        prisma.user.create({ data: { email: "admin2@example.com", password, full_name: "Admin Two", role: "ADMIN" } }),
        prisma.user.create({ data: { email: "teacher1@example.com", password, full_name: "Teacher One", role: "TEACHER" } }),
        prisma.user.create({ data: { email: "teacher2@example.com", password, full_name: "Teacher Two", role: "TEACHER" } }),
        prisma.user.create({ data: { email: "student1@example.com", password, full_name: "Student One", role: "STUDENT" } }),
        prisma.user.create({ data: { email: "student2@example.com", password, full_name: "Student Two", role: "STUDENT" } }),
    ]);
    const books = await Promise.all([
        prisma.book.create({ data: { title: "Flutter Development Guide", author: "John Doe", isbn: "9781234567890", category: "TECHNOLOGY", total_copies: 5, available_copies: 5, published_year: 2024, publisher: "Tech Publisher" } }),
        prisma.book.create({ data: { title: "Deep Learning 101", author: "Jane Smith", isbn: "9781111111111", category: "SCIENCE", total_copies: 4, available_copies: 4, published_year: 2022, publisher: "AI House" } }),
        prisma.book.create({ data: { title: "History of Rome", author: "Maximus", isbn: "9782222222222", category: "HISTORY", total_copies: 3, available_copies: 3 } }),
        prisma.book.create({ data: { title: "Modern Web", author: "Sara Web", isbn: "9783333333333", category: "TECHNOLOGY", total_copies: 6, available_copies: 6 } }),
        prisma.book.create({ data: { title: "Novel of Life", author: "Story Teller", isbn: "9784444444444", category: "NOVEL", total_copies: 7, available_copies: 7 } }),
        prisma.book.create({ data: { title: "Quantum Basics", author: "Phys Kid", isbn: "9785555555555", category: "SCIENCE", total_copies: 2, available_copies: 2 } }),
        prisma.book.create({ data: { title: "World War II", author: "Historian", isbn: "9786666666666", category: "HISTORY", total_copies: 5, available_copies: 5 } }),
        prisma.book.create({ data: { title: "Clean Code", author: "Robert C. Martin", isbn: "9780132350884", category: "TECHNOLOGY", total_copies: 5, available_copies: 5 } }),
        prisma.book.create({ data: { title: "Algorithms", author: "CLRS", isbn: "9787777777777", category: "SCIENCE", total_copies: 4, available_copies: 4 } }),
        prisma.book.create({ data: { title: "Classic Novel", author: "Old Writer", isbn: "9788888888888", category: "NOVEL", total_copies: 3, available_copies: 3 } }),
    ]);
    const borrowSamples = [
        {
            user: users[4],
            book: books[0],
            status: "BORROWED",
            borrow_date: new Date("2024-01-01"),
            due_date: new Date("2024-01-08"),
        },
        {
            user: users[5],
            book: books[1],
            status: "RETURNED",
            borrow_date: new Date("2024-02-01"),
            due_date: new Date("2024-02-08"),
            return_date: new Date("2024-02-05"),
        },
        {
            user: users[5],
            book: books[2],
            status: "BORROWED",
            borrow_date: new Date("2024-03-01"),
            due_date: new Date("2024-03-10"),
        },
        {
            user: users[3],
            book: books[3],
            status: "BORROWED",
            borrow_date: new Date("2024-04-01"),
            due_date: new Date("2024-04-12"),
        },
        {
            user: users[2],
            book: books[4],
            status: "RETURNED",
            borrow_date: new Date("2024-05-01"),
            due_date: new Date("2024-05-10"),
            return_date: new Date("2024-05-05"),
        },
    ];
    for (const b of borrowSamples) {
        await prisma.borrow.create({
            data: {
                user_id: b.user.id,
                book_id: b.book.id,
                status: b.status,
                borrow_date: b.borrow_date,
                due_date: b.due_date,
                return_date: b.return_date,
            },
        });
        if (b.status !== "RETURNED") {
            await prisma.book.update({ where: { id: b.book.id }, data: { available_copies: { decrement: 1 } } });
        }
    }
    // Ensure available_copies not negative
    for (const book of books) {
        const borrowCount = await prisma.borrow.count({ where: { book_id: book.id, NOT: { status: "RETURNED" } } });
        const newAvailable = Math.max(0, book.total_copies - borrowCount);
        await prisma.book.update({ where: { id: book.id }, data: { available_copies: newAvailable } });
    }
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
