import { Prisma } from "@prisma/client";
import { Request, Response } from "express";
import { prisma } from "../../utils/prisma";
import { parsePagination } from "../../utils/pagination";
import { fail, success } from "../../utils/responses";

function buildPriceRange(min?: string, max?: string) {
  const where: any = {};
  if (min) where.gte = new Prisma.Decimal(min);
  if (max) where.lte = new Prisma.Decimal(max);
  return Object.keys(where).length ? where : undefined;
}

export async function listProducts(req: Request, res: Response) {
  const { page, limit, skip } = parsePagination(req.query as Record<string, any>);
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim() : undefined;
  const brand = typeof req.query.brand === "string" ? req.query.brand.trim() : undefined;
  const min_price = typeof req.query.min_price === "string" ? req.query.min_price : undefined;
  const max_price = typeof req.query.max_price === "string" ? req.query.max_price : undefined;
  const available_only = String(req.query.available_only || "").toLowerCase() === "true";

  const where: any = {};
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { brand: { contains: search } },
    ];
  }
  if (category) where.category = category;
  if (brand) where.brand = brand;
  const priceRange = buildPriceRange(min_price, max_price);
  if (priceRange) where.price = priceRange;
  if (available_only) where.is_available = true;

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({ where, skip, take: limit, orderBy: { created_at: "desc" } }),
    prisma.product.count({ where }),
  ]);

  return success(res, "Products fetched", { products, pagination: { page, limit, total } });
}

export async function getProduct(req: Request, res: Response) {
  const id = Number(req.params.id);
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return fail(res, "Product not found", 404);
  return success(res, "Product fetched", { product });
}

export async function createProduct(req: Request, res: Response) {
  const data = req.body;
  try {
    const product = await prisma.product.create({ data });
    return success(res, "Product created", { product }, 201);
  } catch (e) {
    return fail(res, "Cannot create product", 400);
  }
}

export async function updateProduct(req: Request, res: Response) {
  const id = Number(req.params.id);
  const exists = await prisma.product.findUnique({ where: { id } });
  if (!exists) return fail(res, "Product not found", 404);

  const product = await prisma.product.update({ where: { id }, data: req.body });
  return success(res, "Product updated", { product });
}

export async function deleteProduct(req: Request, res: Response) {
  const id = Number(req.params.id);
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return fail(res, "Product not found", 404);

  // block delete if product exists in order items of orders not delivered
  const linked = await prisma.orderItem.findFirst({
    where: { product_id: id, order: { status: { not: "delivered" } } },
  });
  if (linked) return fail(res, "Product has active orders", 400);

  await prisma.product.delete({ where: { id } });
  return success(res, "Product deleted", null);
}

export async function searchProducts(req: Request, res: Response) {
  // reuse listProducts filters
  return listProducts(req, res);
}
