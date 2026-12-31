import type { Request, Response } from "express";
import {
  CreateStockMovementSchema,
  GetStockMovementsQuerySchema,
} from "../types/stock-movement.types.js";
import {
  getAllStockMovements,
  getStockMovementById,
  createStockMovement as addStockMovement,
} from "../services/stock-movements.service.js";

export const getStockMovements = async (req: Request, res: Response) => {
  const validationResult = GetStockMovementsQuerySchema.safeParse(req.query);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect query parameters",
      errors: validationResult.error.issues,
    });
  }

  try {
    const organizationId = req.organization!.id;

    const stockMovements = await getAllStockMovements(
      organizationId,
      validationResult.data,
    );

    return res.status(200).json(stockMovements);
  } catch (error) {
    console.error("Get stock movements error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getStockMovement = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const organizationId = req.organization!.id;

    const stockMovement = await getStockMovementById(id, organizationId);

    if (!stockMovement) {
      return res.status(404).json({
        message: "Stock movement not found",
      });
    }

    return res.status(200).json(stockMovement);
  } catch (error) {
    console.error("Get stock movement error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createStockMovement = async (req: Request, res: Response) => {
  const validationResult = CreateStockMovementSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const organizationId = req.organization!.id;

    const newStockMovement = await addStockMovement(
      organizationId,
      validationResult.data,
    );

    if (newStockMovement === null) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (newStockMovement === false) {
      return res.status(400).json({
        message: "Insufficient stock quantity",
      });
    }

    return res.status(201).json(newStockMovement);
  } catch (error) {
    console.error("Create stock movement error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
