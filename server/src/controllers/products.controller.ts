import type { Request, Response } from "express";
import {
  getAllProducts,
  getProductById as findProductById,
  createProduct as addProduct,
  updateProduct as editProduct,
  deleteProduct as removeProduct,
} from "../services/products.service.js";
import {
  CreateProductSchema,
  UpdateProductSchema,
  type CreateProductInput,
  type UpdateProduct,
} from "../types/product.types.js";

export const getProducts = (_req: Request, res: Response) => {
  return res.json(getAllProducts());
};

export const getProductById = (req: Request, res: Response) => {
  const id = String(req.params.id);
  const product = findProductById(id);

  if (product) {
    return res.json(product);
  }

  return res.status(404).json({
    message: "Product not found",
  });
};

export const createProduct = (
  req: Request<{}, {}, CreateProductInput>,
  res: Response,
) => {
  const validationResult = CreateProductSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  const newProduct = addProduct(validationResult.data);

  return res.status(201).json(newProduct);
};

export const updateProduct = (
  req: Request<{ id: string }, {}, UpdateProduct>,
  res: Response,
) => {
  const id = String(req.params.id);
  const validationResult = UpdateProductSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  const result = editProduct(id, validationResult.data);

  if (!result.success) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  return res.status(200).json(result.updateProduct);
};

export const deleteProduct = (req: Request, res: Response) => {
  const id = String(req.params.id);

  const deleteSuccess = removeProduct(id);

  if (!deleteSuccess) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  return res.status(204).send();
};
