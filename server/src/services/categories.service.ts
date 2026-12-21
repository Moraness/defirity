import { prisma } from "../lib/prisma.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../types/category.types.js";

export const getAllCategories = async (organizationId: string) => {
  return prisma.category.findMany({
    where: {
      organizationId,
    },
    orderBy: {
      name: "asc",
    },
  });
};

export const getCategoryById = async (id: string, organizationId: string) => {
  return prisma.category.findFirst({
    where: {
      id,
      organizationId,
    },
  });
};

export const createCategory = async (
  data: CreateCategoryInput,
  organizationId: string,
) => {
  return prisma.category.create({
    data: {
      ...data,
      organizationId,
    },
  });
};

export const updateCategory = async (
  id: string,
  organizationId: string,
  data: UpdateCategoryInput,
) => {
  const updateData = {
    ...(data.name !== undefined && { name: data.name }),
  };

  const result = await prisma.category.updateMany({
    where: {
      id,
      organizationId,
    },
    data: updateData,
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.category.findFirst({
    where: {
      id,
      organizationId,
    },
  });
};

export const deleteCategory = async (id: string, organizationId: string) => {
  const result = await prisma.category.deleteMany({
    where: {
      id,
      organizationId,
    },
  });

  return result.count > 0;
};
