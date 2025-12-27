import { Router } from "express";
import { authJwt } from "../../middleware/authJwt";
import { requireRole } from "../../middleware/requireRole";
import { validate } from "../../middleware/validate";
import { getCustomer, listCustomers, updateCustomer } from "./customers.controller";
import { customerIdParam, listCustomersQuery, updateCustomerSchema } from "./customers.schema";

const router = Router();

router.get("/", authJwt, requireRole(["ADMIN"]), validate(listCustomersQuery), listCustomers);
router.get("/:id", authJwt, validate(customerIdParam), getCustomer);
router.put("/:id", authJwt, validate(updateCustomerSchema), updateCustomer);

export default router;
