import { Router } from "express";
import { authJwt } from "../../middleware/authJwt";
import { requireRole } from "../../middleware/requireRole";
import { validate } from "../../middleware/validate";
import { createProduct, deleteProduct, getProduct, listProducts, searchProducts, updateProduct } from "./products.controller";
import { createProductSchema, listProductQuerySchema, productIdParam, updateProductSchema } from "./products.schema";

const router = Router();

router.get("/", validate(listProductQuerySchema), listProducts);
router.get("/search", validate(listProductQuerySchema), searchProducts);
router.get("/:id", validate(productIdParam), getProduct);
router.post("/", authJwt, requireRole(["ADMIN"]), validate(createProductSchema), createProduct);
router.put("/:id", authJwt, requireRole(["ADMIN"]), validate(updateProductSchema), updateProduct);
router.delete("/:id", authJwt, requireRole(["ADMIN"]), validate(productIdParam), deleteProduct);

export default router;
