import { prisma } from "../lib/prisma.js";
import type {
  CreateProductSupplierInput,
  UpdateProductSupplierInput,
} from "../types/product-supplier.types.js";

export const getAllProductSuppliers = async (organizationId: string) => {
  return prisma.productSupplier.findMany({
    where: {
      product: {
        organizationId,
      },
      supplier: {
        organizationId,
      },
    },
    include: {
      product: true,
      supplier: true,
    },
  });
};

export const getProductSuppliersByProductId = async (
  productId: string,
  organizationId: string,
) => {
  return prisma.productSupplier.findMany({
    where: {
      product: {
        id: productId,
        organizationId,
      },
      supplier: {
        organizationId,
      },
    },
    include: {
      product: true,
      supplier: true,
    },
  });
};

export const createProductSupplier = async (
  data: CreateProductSupplierInput,
  organizationId: string,
) => {
  const getProduct = await prisma.product.findFirst({
    where: {
      id: data.productId,
      organizationId,
    },
  });

  const getSupplier = await prisma.supplier.findFirst({
    where: {
      id: data.supplierId,
      organizationId,
    },
  });

  if (!getProduct || !getSupplier) {
    return null;
  }

  return prisma.productSupplier.create({
    data: {
      productId: data.productId,
      supplierId: data.supplierId,
      supplierPrice: data.supplierPrice,
    },
    include: {
      product: true,
      supplier: true,
    },
  });
};

export const updateProductSupplier = async (
  productId: string,
  supplierId: string,
  organizationId: string,
  data: UpdateProductSupplierInput,
) => {
  const result = await prisma.productSupplier.updateMany({
    where: {
      productId,
      supplierId,
      product: {
        organizationId,
      },
      supplier: {
        organizationId,
      },
    },
    data: {
      supplierPrice: data.supplierPrice,
    },
  });

  if (result.count === 0) {
    return null;
  }

  return prisma.productSupplier.findFirst({
    where: {
      productId,
      supplierId,
      product: {
        organizationId,
      },
      supplier: {
        organizationId,
      },
    },
    include: {
      product: true,
      supplier: true,
    },
  });
};

export const deleteProductSupplier = async (
  productId: string,
  supplierId: string,
  organizationId: string,
) => {
  const result = await prisma.productSupplier.deleteMany({
    where: {
      productId,
      supplierId,
      product: {
        organizationId,
      },
      supplier: {
        organizationId,
      },
    },
  });

  return result.count > 0;
};
