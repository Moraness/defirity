import type { Request, Response } from "express";
import {
  CreateCategorySchema,
  UpdateCategorySchema,
} from "../types/category.types.js";
import {
  getAllCategories,
  getCategoryById,
  createCategory as addCategory,
  updateCategory as editCategory,
  deleteCategory as removeCategory,
} from "../services/categories.service.js";
import { Prisma } from "../generated/prisma/client.js";

export const getCategories = async (_req: Request, res: Response) => {
  try {
    const organizationId = _req.organization!.id;

    const categories = await getAllCategories(organizationId);

    return res.status(200).json(categories);
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getCategory = async (req: Request, res: Response) => {
  try {
    const organizationId = req.organization!.id;

    const category = await getCategoryById(
      req.params.id as string,
      organizationId,
    );

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    return res.status(200).json(category);
  } catch (error) {
    console.error("Get category error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  const validationResult = CreateCategorySchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const organizationId = req.organization!.id;

    const category = await addCategory(validationResult.data, organizationId);

    return res.status(201).json(category);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    console.error("Create category error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  const validationResult = UpdateCategorySchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const organizationId = req.organization!.id;

    const updatedCategory = await editCategory(
      req.params.id as string,
      organizationId,
      validationResult.data,
    );

    if (!updatedCategory) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    return res.status(200).json(updatedCategory);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "A category with this name already exists",
      });
    }

    console.error("Update category error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const organizationId = req.organization!.id;

    const deleteSuccess = await removeCategory(
      req.params.id as string,
      organizationId,
    );

    if (!deleteSuccess) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
