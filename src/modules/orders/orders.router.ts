import { Router } from "express";
import { authJwt } from "../../middleware/authJwt";
import { requireRole } from "../../middleware/requireRole";
import { validate } from "../../middleware/validate";
import { createOrder, getOrder, listOrders, listOrdersByCustomer, payOrder, updateOrderStatus } from "./orders.controller";
import { createOrderSchema, listOrdersQuery, orderIdParam, payOrderSchema, updateStatusSchema } from "./orders.schema";

const router = Router();

router.post("/", authJwt, validate(createOrderSchema), createOrder);
router.get("/admin/all", authJwt, requireRole(["ADMIN"]), validate(listOrdersQuery), listOrders);
router.get("/customers/:id", authJwt, validate(listOrdersQuery), listOrdersByCustomer);
router.get("/:id", authJwt, validate(orderIdParam), getOrder);
router.put("/:id/status", authJwt, validate(updateStatusSchema), updateOrderStatus);
router.post("/:id/pay", authJwt, validate(payOrderSchema), payOrder);

export default router;
