import { prisma } from "../lib/prisma.js";
import type {
  CreateSupplierInput,
  UpdateSupplierInput,
} from "../types/supplier.types.js";

export const getAllSuppliers = async (organizationId: string) => {
  return prisma.supplier.findMany({
    where: {
      organizationId,
    },
    orderBy: {
      name: "asc",
    },
  });
};

export const getSupplierById = async (id: string, organizationId: string) => {
  return prisma.supplier.findFirst({
    where: {
      id,
      organizationId,
    },
  });
};

export const createSupplier = async (
  data: CreateSupplierInput,
  organizationId: string,
) => {
  return prisma.supplier.create({
    data: {
      name: data.name,
      ...(data.email !== undefined && { email: data.email }),
      ...(data.phone !== undefined && { phone: data.phone }),
      organizationId,
    },
  });
};

export const updateSupplier = async (
  id: string,
  organizationId: string,
  data: UpdateSupplierInput,
) => {
  const updateData = {
    ...(data.name !== undefined && { name: data.name }),
    ...(data.email !== undefined && { email: data.email }),
    ...(data.phone !== undefined && { phone: data.phone }),
  };

  const result = await prisma.supplier.updateMany({
    where: {
      id,
      organizationId,
    },
    data: updateData,
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.supplier.findFirst({
    where: {
      id,
      organizationId,
    },
  });
};

export const deleteSupplier = async (id: string, organizationId: string) => {
  const result = await prisma.supplier.deleteMany({
    where: {
      id,
      organizationId,
    },
  });

  return result.count > 0;
};
