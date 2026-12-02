import express from "express";

const router = express.Router();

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

router.get("/", (req, res) => {
  res.json(products);
});

router.get("/:id", (req, res) => {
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

router.post("/", (req, res) => {
  const { name, quantity, price } = req.body;
  let errorName = "";
  let errorQuantity = "";
  let errorPrice = "";

  if (!(typeof name === "string" && name.trim().length > 0)) {
    errorName = "Ошибка в названии товара";
  }

  if (!(Number.isInteger(quantity) && quantity >= 0)) {
    errorQuantity = "Ошибка в количестве товаров";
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

export default router;