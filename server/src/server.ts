import express from "express";
import { stringify } from "node:querystring";

const app = express();

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(express.json());

const PORT = 3000;

app.get("/", (req, res) => {
  res.send("Welcome ro DEFIRITY API!");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

const products = [
  {
    id: 1,
    name: "Office Chair",
    quantity: 15,
    price: 120,
  },
  {
    id: 2,
    name: "Desk Lamp",
    quantity: 8,
    price: 45,
  },
];

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.get("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((product) => product.id === id);

  if (product) {
    res.json(product);
  } else {
    res.status(404).json({
      message: "Product not found",
    });
  }
});

app.post("/api/products", (req, res) => {
  const { name, quantity, price } = req.body;
  let errorName = "";
  let errorQuantity = "";
  let errorPrice = "";

  if (!(typeof name === "string" && name.trim().length > 0)) {
    errorName = "Ошибка в названии товара";
  }

  if (!(Number.isInteger(quantity) && quantity >= 0)) {
    errorQuantity = "Ошибка в колчиестве товаров";
  }

  if (!(Number.isFinite(price) && price > 0)) {
    errorPrice = "Ошибка в цене товара";
  }

  if (!errorName && !errorQuantity && !errorPrice) {
    const newProduct = {
      id: products.length + 1,
      name,
      quantity,
      price,
    };

    products.push(newProduct);

    res.status(201).json(newProduct);
  } else {
    res.status(400).json({
      message: "Некорректность данных",
      errors: {
        name: errorName,
        quantity: errorQuantity,
        price: errorPrice,
      },
    });
  }
});

