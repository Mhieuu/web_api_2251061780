import { z } from "zod";

const price = z.preprocess((v) => (v === undefined ? undefined : Number(v)), z.number());
const intInput = z.preprocess((v) => (v === undefined ? undefined : Number(v)), z.number().int());

export const productIdParam = z.object({
  params: z.object({ id: z.string().transform(Number) }),
});

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    price: price,
    category: z.string().min(1),
    brand: z.string().optional(),
    stock: intInput.optional().default(0),
    image_url: z.string().url().optional(),
    is_available: z.boolean().optional(),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({ id: z.string().transform(Number) }),
  body: z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    price: price.optional(),
    category: z.string().optional(),
    brand: z.string().optional(),
    stock: intInput.optional(),
    image_url: z.string().url().optional(),
    is_available: z.boolean().optional(),
  }),
});

export const listProductQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().optional(),
    category: z.string().optional(),
    brand: z.string().optional(),
    min_price: z.string().optional(),
    max_price: z.string().optional(),
    available_only: z.string().optional(),
  }),
});
