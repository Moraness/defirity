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
  type UpdateProductInput,
} from "../types/product.types.js";

export const getProducts = async (req: Request, res: Response) => {
  const organizationId = req.organization!.id;

  const products = await getAllProducts(organizationId);

  return res.json(products);
};

export const getProductById = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const organizationId = req.organization!.id;

  const product = await findProductById(id, organizationId);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  return res.json(product);
};

export const createProduct = async (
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

  const organizationId = req.organization!.id;

  const newProduct = await addProduct(validationResult.data, organizationId);

  return res.status(201).json(newProduct);
};

export const updateProduct = async (
  req: Request<{ id: string }, {}, UpdateProductInput>,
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

  const organizationId = req.organization!.id;

  const updateProduct = await editProduct(
    id,
    organizationId,
    validationResult.data,
  );

  if (!updateProduct) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  return res.status(200).json(updateProduct);
};

export const deleteProduct = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const organizationId = req.organization!.id;

  const deleteSuccess = await removeProduct(id, organizationId);

  if (!deleteSuccess) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  return res.status(204).send();
};
