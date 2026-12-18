import { prisma } from "../lib/prisma.js";
import type {
  CreateProductInput,
  UpdateProductInput,
} from "../types/product.types.js";

export const getAllProducts = (organizationId: string) => {
  return prisma.product.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
  });
};

export const getProductById = (id: string, organizationId: string) => {
  return prisma.product.findFirst({
    where: {
      id,
      organizationId,
    },
  });
};

export const createProduct = (
  data: CreateProductInput,
  organizationId: string,
) => {
  return prisma.product.create({
    data: {
      name: data.name,
      sku: data.sku,
      quantity: data.quantity ?? 0,
      minQuantity: data.minQuantity ?? 0,
      purchasePrice: data.purchasePrice,
      categoryId: data.categoryId ?? null,
      organizationId,
    },
  });
};

export const updateProduct = async (
  id: string,
  organizationId: string,
  data: UpdateProductInput,
) => {
  const updateData = {
    ...(data.name !== undefined && { name: data.name }),
    ...(data.sku !== undefined && { sku: data.sku }),
    ...(data.quantity !== undefined && {
      quantity: data.quantity,
    }),
    ...(data.minQuantity !== undefined && {
      minQuantity: data.minQuantity,
    }),
    ...(data.purchasePrice !== undefined && {
      purchasePrice: data.purchasePrice,
    }),
    ...(data.categoryId !== undefined && {
      categoryId: data.categoryId,
    }),
  };

  const result = await prisma.product.updateMany({
    where: {
      id,
      organizationId,
    },
    data: updateData,
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.product.findFirst({
    where: {
      id,
      organizationId,
    },
  });
};

export const deleteProduct = async (id: string, organizationId: string) => {
  const result = await prisma.product.deleteMany({
    where: {
      id,
      organizationId,
    },
  });

  return result.count > 0;
};
