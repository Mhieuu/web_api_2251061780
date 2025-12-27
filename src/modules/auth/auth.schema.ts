import { z } from "zod";

const roleInput = z
  .string()
  .transform((v) => v.toUpperCase())
  .pipe(z.enum(["CUSTOMER", "ADMIN"]));

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
    full_name: z.string().min(1),
    phone_number: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    postal_code: z.string().optional(),
    role: roleInput.optional().default("CUSTOMER"),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
});
