import { Request, Response } from "express";
import { prisma } from "../../utils/prisma";
import { parsePagination } from "../../utils/pagination";
import { fail, success } from "../../utils/responses";

export async function listCustomers(req: Request, res: Response) {
  const { page, limit, skip } = parsePagination(req.query as Record<string, any>);
  const [customers, total] = await prisma.$transaction([
    prisma.customer.findMany({
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
      select: {
        id: true,
        email: true,
        full_name: true,
        phone_number: true,
        address: true,
        city: true,
        postal_code: true,
        role: true,
        is_active: true,
        created_at: true,
      },
    }),
    prisma.customer.count(),
  ]);
  return success(res, "Customers fetched", { customers, pagination: { page, limit, total } });
}

export async function getCustomer(req: Request, res: Response) {
  const id = Number(req.params.id);
  const customer = await prisma.customer.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      full_name: true,
      phone_number: true,
      address: true,
      city: true,
      postal_code: true,
      role: true,
      is_active: true,
      created_at: true,
    },
  });
  if (!customer) return fail(res, "Customer not found", 404);
  const isSelf = req.user?.id === id;
  const isAdmin = req.user?.role === "ADMIN";
  if (!isAdmin && !isSelf) return fail(res, "Forbidden", 403);
  return success(res, "Customer fetched", { customer });
}

export async function updateCustomer(req: Request, res: Response) {
  const id = Number(req.params.id);
  const isSelf = req.user?.id === id;
  const isAdmin = req.user?.role === "ADMIN";
  if (!isAdmin && !isSelf) return fail(res, "Forbidden", 403);

  const data = req.body as any;
  const exists = await prisma.customer.findUnique({ where: { id } });
  if (!exists) return fail(res, "Customer not found", 404);

  const updated = await prisma.customer.update({ where: { id }, data });
  const { password: _pw, ...safe } = updated;
  return success(res, "Customer updated", { customer: safe });
}
