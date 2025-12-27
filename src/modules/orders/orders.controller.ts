import { Prisma } from "@prisma/client";
import { Request, Response } from "express";
import { prisma } from "../../utils/prisma";
import { parsePagination } from "../../utils/pagination";
import { fail, success } from "../../utils/responses";

const SHIPPING_FEE = new Prisma.Decimal(30000);

async function generateOrderNumber() {
  const count = await prisma.order.count();
  const seq = String(count + 1).padStart(5, "0");
  const today = new Date();
  const yyyymmdd = today.toISOString().slice(0, 10).replace(/-/g, "");
  return `ORD-${yyyymmdd}-${seq}`;
}

export async function createOrder(req: Request, res: Response) {
  if (!req.user) return fail(res, "Unauthorized", 401);
  const { items, shipping_addr, payment_method } = req.body;

  // fetch products
  const productIds = items.map((i: any) => i.product_id);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const byId = new Map(products.map((p) => [p.id, p]));

  for (const item of items) {
    const p = byId.get(item.product_id);
    if (!p) return fail(res, `Product ${item.product_id} not found`, 400);
    if (p.stock < item.quantity) return fail(res, `Not enough stock for ${p.name}`, 400);
  }

  const subtotal = items.reduce((sum: Prisma.Decimal, it: any) => {
    const p = byId.get(it.product_id)!;
    return sum.add(p.price.mul(it.quantity));
  }, new Prisma.Decimal(0));
  const shipping_fee = SHIPPING_FEE;
  const total = subtotal.add(shipping_fee);
  const order_number = await generateOrderNumber();

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        customer_id: req.user!.id,
        order_number,
        subtotal,
        shipping_fee,
        total,
        shipping_addr: shipping_addr,
        status: "pending",
        payment_status: "pending",
        payment_method: payment_method || null,
      },
    });

    for (const item of items) {
      const p = byId.get(item.product_id)!;
      await tx.orderItem.create({
        data: {
          order_id: created.id,
          product_id: p.id,
          quantity: item.quantity,
          price: p.price,
        },
      });
      await tx.product.update({ where: { id: p.id }, data: { stock: { decrement: item.quantity } } });
    }
    return created;
  });

  const orderWithItems = await prisma.order.findUnique({
    where: { id: order.id },
    include: { order_items: { include: { product: true } } },
  });
  return success(res, "Order created", { order: orderWithItems }, 201);
}

export async function getOrder(req: Request, res: Response) {
  if (!req.user) return fail(res, "Unauthorized", 401);
  const id = Number(req.params.id);
  const order = await prisma.order.findUnique({
    where: { id },
    include: { order_items: { include: { product: true } }, customer: true },
  });
  if (!order) return fail(res, "Order not found", 404);
  const isOwner = order.customer_id === req.user.id;
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwner && !isAdmin) return fail(res, "Forbidden", 403);
  return success(res, "Order fetched", { order });
}

export async function listOrdersByCustomer(req: Request, res: Response) {
  if (!req.user) return fail(res, "Unauthorized", 401);
  const customerId = Number(req.params.id);
  const isOwner = customerId === req.user.id;
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwner && !isAdmin) return fail(res, "Forbidden", 403);

  const { page, limit, skip } = parsePagination(req.query as Record<string, any>);
  const status = typeof req.query.status === "string" ? req.query.status : undefined;

  const where: any = { customer_id: customerId };
  if (status) where.status = status;

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
      include: { order_items: { include: { product: true } } },
    }),
    prisma.order.count({ where }),
  ]);

  return success(res, "Orders fetched", { orders, pagination: { page, limit, total } });
}

export async function listOrders(req: Request, res: Response) {
  if (!req.user || req.user.role !== "ADMIN") return fail(res, "Forbidden", 403);
  const { page, limit, skip } = parsePagination(req.query as Record<string, any>);
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const where: any = {};
  if (status) where.status = status;

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({ where, skip, take: limit, orderBy: { created_at: "desc" }, include: { order_items: { include: { product: true } }, customer: true } }),
    prisma.order.count({ where }),
  ]);

  return success(res, "Orders fetched", { orders, pagination: { page, limit, total } });
}

export async function updateOrderStatus(req: Request, res: Response) {
  if (!req.user) return fail(res, "Unauthorized", 401);
  const id = Number(req.params.id);
  const order = await prisma.order.findUnique({ where: { id }, include: { order_items: true } });
  if (!order) return fail(res, "Order not found", 404);
  const isOwner = order.customer_id === req.user.id;
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwner && !isAdmin) return fail(res, "Forbidden", 403);

  const status = String((req.body as any).status || "");
  const updated = await prisma.$transaction(async (tx) => {
    if (status === "cancelled") {
      for (const item of order.order_items) {
        await tx.product.update({
          where: { id: item.product_id },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
    return tx.order.update({ where: { id }, data: { status } });
  });

  return success(res, "Order status updated", { order: updated });
}

export async function payOrder(req: Request, res: Response) {
  if (!req.user) return fail(res, "Unauthorized", 401);
  const id = Number(req.params.id);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return fail(res, "Order not found", 404);
  const isOwner = order.customer_id === req.user.id;
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwner && !isAdmin) return fail(res, "Forbidden", 403);

  const payment_method = (req.body as any).payment_method || "card";
  const updated = await prisma.order.update({ where: { id }, data: { payment_status: "paid", payment_method } });
  return success(res, "Order paid", { order: updated });
}
