import { z } from "zod";

export const customerIdParam = z.object({
  params: z.object({ id: z.string().transform(Number) }),
});

export const updateCustomerSchema = z.object({
  params: z.object({ id: z.string().transform(Number) }),
  body: z.object({
    full_name: z.string().optional(),
    phone_number: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    postal_code: z.string().optional(),
    is_active: z.boolean().optional(),
  }),
});

export const listCustomersQuery = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
});
