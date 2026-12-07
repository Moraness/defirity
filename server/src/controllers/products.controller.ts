import type { Request, Response } from "express";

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

export const getProducts = (_req: Request, res: Response) => {
  return res.json(products);
};

export const getProductById = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const product = products.find((product) => product.id === id);

  if (product) {
    return res.json(product);
  }

  return res.status(404).json({
    message: "Product not found",
  });
};

export const createProduct = (req: Request, res: Response) => {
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

    return res.status(201).json(newProduct);
  } else {
    return res.status(400).json({
      message: "Некорректность данных",
      errors: {
        name: errorName,
        quantity: errorQuantity,
        price: errorPrice,
      },
    });
  }
};
