import express from "express";
import productsRouter from "./routes/products.routes.js";
import authRouter from "./routes/auth.routes.js";
import categoriesRouter from "./routes/categories.routes.js";
import suppliersRouter from "./routes/suppliers.routes.js";
import productSuppliersRouter from "./routes/product-suppliers.routes.js";
import purchaseOrdersRouter from "./routes/purchase-orders.routes.js";
import stockMovementsRouter from "./routes/stock-movements.routes.js";

const app = express();

const PORT = 3000;

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(express.json());

app.use("/api/auth", authRouter);

app.use("/api/products", productsRouter);

app.use("/api/categories", categoriesRouter);

app.use("/api/suppliers", suppliersRouter);

app.use("/api/product-suppliers", productSuppliersRouter);

app.use("/api/purchase-orders", purchaseOrdersRouter);

app.use("/api/stock-movements", stockMovementsRouter);

app.get("/", (req, res) => {
  res.send("Welcome ro DEFIRITY API!");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
