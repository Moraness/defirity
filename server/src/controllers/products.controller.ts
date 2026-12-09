import type { Request, Response } from "express";
import {
  getAllProducts,
  getProductById as findProductById,
  createProduct as addProduct,
} from "../services/products.service.js";

export const getProducts = (_req: Request, res: Response) => {
  return res.json(getAllProducts());
};

export const getProductById = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const product = findProductById(id);

  if (product) {
    return res.json(product);
  }

  return res.status(404).json({
    message: "Product not found",
  });
};

export const createProduct = (req: Request, res: Response) => {
  const { name, quantity, price } = req.body;

  const result = addProduct({
    name,
    quantity,
    price,
  });

  if (!result.success) {
    return res.status(400).json({
      message: "Некорректность данных",
      errors: result.errors,
    });
  }

  return res.status(201).json(result.newProduct);
};
