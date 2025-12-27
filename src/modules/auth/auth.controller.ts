import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { prisma } from "../../utils/prisma";
import { fail, success } from "../../utils/responses";
import { hashPassword, verifyPassword } from "../../utils/password";

const STUDENT_ID = "2251061780";

export async function register(req: Request, res: Response) {
  const { email, password, full_name, phone_number, address, city, postal_code } = req.body;
  const roleValue = (req.body.role || "CUSTOMER").toUpperCase();

  const existing = await prisma.customer.findUnique({ where: { email } });
  if (existing) {
    return fail(res, "Email already exists", 409);
  }

  const passwordHash = await hashPassword(password);
  const customer = await prisma.customer.create({
    data: {
      email,
      password: passwordHash,
      full_name,
      phone_number,
      address,
      city,
      postal_code,
      role: roleValue,
    },
  });

  const { password: _pw, ...safeCustomer } = customer;
  const token = jwt.sign(
    { id: customer.id, email: customer.email, role: customer.role, full_name: customer.full_name },
    env.jwtSecret as jwt.Secret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"] }
  );

  return success(res, "Customer registered successfully", { token, customer: safeCustomer, student_id: STUDENT_ID }, 201);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  const customer = await prisma.customer.findUnique({ where: { email } });
  if (!customer) {
    return fail(res, "Invalid email or password", 401);
  }

  const valid = await verifyPassword(password, customer.password);
  if (!valid) {
    return fail(res, "Invalid email or password", 401);
  }

  const token = jwt.sign(
    { id: customer.id, email: customer.email, role: customer.role, full_name: customer.full_name },
    env.jwtSecret as jwt.Secret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"] }
  );

  const { password: _pw, ...safeCustomer } = customer;
  // Log student_id on successful login for verification
  console.log(`[auth/login] user=${customer.email} student_id=${STUDENT_ID}`);
  return success(res, "Login successful", { token, customer: safeCustomer, student_id: STUDENT_ID });
}

export async function me(req: Request, res: Response) {
  if (!req.user) {
    return fail(res, "Unauthorized", 401);
  }

  const customer = await prisma.customer.findUnique({ where: { id: req.user.id } });
  if (!customer) {
    return fail(res, "User not found", 404);
  }

  const { password: _pw, ...safeCustomer } = customer;
  return success(res, "Current user", { customer: safeCustomer, student_id: STUDENT_ID });
}
