import type { Request, Response } from "express";
import {
  getAllProductSuppliers,
  getProductSuppliersByProductId,
  createProductSupplier as addProductSupplier,
  updateProductSupplier as editProductSupplier,
  deleteProductSupplier as removeProductSupplier,
} from "../services/product-suppliers.service.js";
import {
  CreateProductSupplierSchema,
  UpdateProductSupplierSchema,
} from "../types/product-supplier.types.js";
import { Prisma } from "../generated/prisma/client.js";

export const getProductSuppliers = async (req: Request, res: Response) => {
  try {
    const organizationId = req.organization!.id;

    const productSuppliers = await getAllProductSuppliers(organizationId);

    return res.status(200).json(productSuppliers);
  } catch (error) {
    console.error("Get product suppliers error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getProductSupplier = async (req: Request, res: Response) => {
  try {
    const productId = String(req.params.productId);
    const organizationId = req.organization!.id;

    const productSupplier = await getProductSuppliersByProductId(
      productId,
      organizationId,
    );

    return res.status(200).json(productSupplier);
  } catch (error) {
    console.error("Get product supplier error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createProductSupplier = async (req: Request, res: Response) => {
  const validationResult = CreateProductSupplierSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const organizationId = req.organization!.id;

    const newProductSupplier = await addProductSupplier(
      validationResult.data,
      organizationId,
    );

    if (!newProductSupplier) {
      return res.status(404).json({
        message: "Product or supplier not found",
      });
    }

    return res.status(201).json(newProductSupplier);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "Product supplier already exists",
      });
    }

    console.error("Create product supplier error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateProductSupplier = async (req: Request, res: Response) => {
  const validationResult = UpdateProductSupplierSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const productId = String(req.params.productId);
    const supplierId = String(req.params.supplierId);
    const organizationId = req.organization!.id;

    const updatedProductSupplier = await editProductSupplier(
      productId,
      supplierId,
      organizationId,
      validationResult.data,
    );

    if (!updatedProductSupplier) {
      return res.status(404).json({
        message: "Product supplier not found",
      });
    }

    return res.status(200).json(updatedProductSupplier);
  } catch (error) {
    console.error("Update product supplier error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const deleteProductSupplier = async (req: Request, res: Response) => {
  try {
    const productId = String(req.params.productId);
    const supplierId = String(req.params.supplierId);
    const organizationId = req.organization!.id;

    const deleteSuccess = await removeProductSupplier(
      productId,
      supplierId,
      organizationId,
    );

    if (!deleteSuccess) {
      return res.status(404).json({
        message: "Product supplier not found",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error("Delete product supplier error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
