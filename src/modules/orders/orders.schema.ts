import { z } from "zod";

const intInput = z.preprocess((v) => (v === undefined ? undefined : Number(v)), z.number().int());
const qtyInput = z.preprocess((v) => (v === undefined ? undefined : Number(v)), z.number().int().min(1));

export const orderIdParam = z.object({
  params: z.object({ id: z.string().transform(Number) }),
});

export const createOrderSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          product_id: intInput,
          quantity: qtyInput,
        })
      )
      .min(1),
    shipping_addr: z.string().min(1),
    payment_method: z.string().optional(),
  }),
});

export const updateStatusSchema = z.object({
  params: z.object({ id: z.string().transform(Number) }),
  body: z.object({ status: z.string().min(1) }),
});

export const payOrderSchema = z.object({
  params: z.object({ id: z.string().transform(Number) }),
  body: z.object({ payment_method: z.string().min(1) }),
});

export const listOrdersQuery = z.object({
  query: z.object({
    status: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
});
