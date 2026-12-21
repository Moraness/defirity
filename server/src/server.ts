import express from "express";
import productsRouter from "./routes/products.routes.js";
import authRouter from "./routes/auth.routes.js";
import categoriesRouter from "./routes/categories.routes.js";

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

app.get("/", (req, res) => {
  res.send("Welcome ro DEFIRITY API!");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
