import { prisma } from "../lib/prisma.js";
import { StockMovementType } from "../generated/prisma/client.js";
import type { CreateStockMovementInput } from "../types/stock-movement.types.js";

export const getAllStockMovements = async (
  organizationId: string,
  filters: {
    productId?: string | undefined;
    type?: StockMovementType | undefined;
    from?: string | undefined;
    to?: string | undefined;
  },
) => {
  const fromDate = filters.from
    ? new Date(`${filters.from}T00:00:00.000Z`)
    : undefined;
  const toDate = filters.to
    ? new Date(`${filters.to}T00:00:00.000Z`)
    : undefined;

  if (toDate) {
    toDate.setUTCDate(toDate.getUTCDate() + 1);
  }

  return prisma.stockMovement.findMany({
    where: {
      organizationId,
      ...(filters.productId && { productId: filters.productId }),
      ...(filters.type && { type: filters.type }),
      createdAt: {
        ...(fromDate && { gte: fromDate }),
        ...(toDate && { lt: toDate }),
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const getStockMovementById = async (
  id: string,
  organizationId: string,
) => {
  return prisma.stockMovement.findFirst({
    where: {
      id,
      organizationId,
    },
  });
};

export const createStockMovement = async (
  organizationId: string,
  data: CreateStockMovementInput,
) => {
  const isIncoming = data.type === "IN" || data.type === "ADJUSTMENT_IN";

  return prisma.$transaction(async (tx) => {
    const result = await tx.product.updateMany({
      where: {
        id: data.productId,
        organizationId,
        ...(!isIncoming && {
          quantity: {
            gte: data.quantity,
          },
        }),
      },
      data: {
        quantity: isIncoming
          ? { increment: data.quantity }
          : { decrement: data.quantity },
      },
    });

    if (result.count === 0) {
      const product = await tx.product.findFirst({
        where: {
          id: data.productId,
          organizationId,
        },
        select: {
          id: true,
        },
      });

      if (!product) {
        return null;
      }

      return false;
    }

    return tx.stockMovement.create({
      data: {
        type: data.type,
        quantity: data.quantity,
        productId: data.productId,
        organizationId,
        ...(data.reason && { reason: data.reason }),
      },
    });
  });
};
