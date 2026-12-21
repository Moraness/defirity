import type { Request, Response } from "express";
import {
  CreateSupplierSchema,
  UpdateSupplierSchema,
} from "../types/supplier.types.js";
import {
  getAllSuppliers,
  getSupplierById,
  createSupplier as addSupplier,
  updateSupplier as editSupplier,
  deleteSupplier as removeSupplier,
} from "../services/suppliers.service.js";

export const getSuppliers = async (_req: Request, res: Response) => {
  try {
    const organizationId = _req.organization!.id;

    const suppliers = await getAllSuppliers(organizationId);

    return res.status(200).json(suppliers);
  } catch (error) {
    console.error("Get suppliers error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getSupplier = async (req: Request, res: Response) => {
  try {
    const organizationId = req.organization!.id;

    const supplier = await getSupplierById(
      req.params.id as string,
      organizationId,
    );

    if (!supplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    return res.status(200).json(supplier);
  } catch (error) {
    console.error("Get supplier error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createSupplier = async (req: Request, res: Response) => {
  const validationResult = CreateSupplierSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const organizationId = req.organization!.id;

    const supplier = await addSupplier(validationResult.data, organizationId);

    return res.status(201).json(supplier);
  } catch (error) {
    console.error("Create supplier error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateSupplier = async (req: Request, res: Response) => {
  const validationResult = UpdateSupplierSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const organizationId = req.organization!.id;

    const updatedSupplier = await editSupplier(
      req.params.id as string,
      organizationId,
      validationResult.data,
    );

    if (!updatedSupplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    return res.status(200).json(updatedSupplier);
  } catch (error) {
    console.error("Update supplier error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


export const deleteSupplier = async (req: Request, res: Response) => {
  try {
    const organizationId = req.organization!.id;

    const deleteSuccess = await removeSupplier(
      req.params.id as string,
      organizationId,
    );

    if (!deleteSuccess) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error("Delete supplier error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
