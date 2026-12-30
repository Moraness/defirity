import type { Request, Response } from "express";
import {
  CreatePurchaseOrderSchema,
  UpdatePurchaseOrderStatusSchema,
  ReceivePurchaseOrderSchema,
} from "../types/purchase-order.types.js";
import {
  getAllPurchaseOrders,
  getPurchaseOrderById,
  createPurchaseOrder as addPurchaseOrder,
  updatePurchaseOrderStatus as changePurchaseOrderStatus,
  receivePurchaseOrder as receivePurchaseOrderService,
} from "../services/purchase-orders.service.js";

export const getPurchaseOrders = async (req: Request, res: Response) => {
  try {
    const organizationId = req.organization!.id;

    const purchaseOrders = await getAllPurchaseOrders(organizationId);

    return res.status(200).json(purchaseOrders);
  } catch (error) {
    console.error("Get purchase orders error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getPurchaseOrder = async (req: Request, res: Response) => {
  try {
    const purchaseOrderId = String(req.params.id);
    const organizationId = req.organization!.id;

    const purchaseOrder = await getPurchaseOrderById(
      purchaseOrderId,
      organizationId,
    );

    if (!purchaseOrder) {
      return res.status(404).json({
        message: "Purchase order not found",
      });
    }

    return res.status(200).json(purchaseOrder);
  } catch (error) {
    console.error("Get purchase order error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createPurchaseOrder = async (req: Request, res: Response) => {
  const validationResult = CreatePurchaseOrderSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const organizationId = req.organization!.id;

    const newPurchaseOrder = await addPurchaseOrder(
      validationResult.data,
      organizationId,
    );

    if (!newPurchaseOrder) {
      return res.status(404).json({
        message: "Product or supplier not found",
      });
    }

    return res.status(201).json(newPurchaseOrder);
  } catch (error) {
    console.error("Create purchase order error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updatePurchaseOrderStatus = async (
  req: Request,
  res: Response,
) => {
  const validationResult = UpdatePurchaseOrderStatusSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const purchaseOrderId = String(req.params.id);
    const organizationId = req.organization!.id;

    const updatedStatus = await changePurchaseOrderStatus(
      purchaseOrderId,
      organizationId,
      validationResult.data,
    );

    if (updatedStatus === null) {
      return res.status(404).json({
        message: "Purchase order not found",
      });
    }

    if (!updatedStatus) {
      return res.status(400).json({
        message: "Transition is prohibited",
      });
    }

    return res.status(200).json(updatedStatus);
  } catch (error) {
    console.error("Update purchase order status error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const receivePurchaseOrder = async (req: Request, res: Response) => {
  const validationResult = ReceivePurchaseOrderSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const purchaseOrderId = String(req.params.id);
    const organizationId = req.organization!.id;

    const result = await receivePurchaseOrderService(
      purchaseOrderId,
      organizationId,
      validationResult.data,
    );

    if (result === null) {
      return res.status(404).json({
        message: "Purchase order not found",
      });
    }

    if (result === false) {
      return res.status(400).json({
        message: "Cannot receive purchase order",
      });
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error("Receive purchase order error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
