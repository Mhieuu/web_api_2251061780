import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { swaggerSpec } from "./docs/swagger";
import authRouter from "./modules/auth/auth.router";
import customerRouter from "./modules/customers/customers.router";
import productRouter from "./modules/products/products.router";
import orderRouter from "./modules/orders/orders.router";

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan(env.nodeEnv === "development" ? "dev" : "combined"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/health", (_req, res) => {
  res.json({ success: true, message: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/customers", customerRouter);
app.use("/api/products", productRouter);
app.use("/api/orders", orderRouter);

app.use(errorHandler);

export default app;
