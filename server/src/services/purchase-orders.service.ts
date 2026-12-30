import { prisma } from "../lib/prisma.js";
import type {
  CreatePurchaseOrderInput,
  ReceivePurchaseOrderInput,
  UpdatePurchaseOrderStatusInput,
} from "../types/purchase-order.types.js";
import { PurchaseOrderStatus } from "../generated/prisma/enums.js";

export const getAllPurchaseOrders = async (organizationId: string) => {
  return prisma.purchaseOrder.findMany({
    where: {
      organizationId,
    },
    include: {
      supplier: true,
      purchaseOrderItems: {
        include: {
          product: true,
        },
      },
    },
  });
};

export const getPurchaseOrderById = async (
  purchaseOrderId: string,
  organizationId: string,
) => {
  return prisma.purchaseOrder.findFirst({
    where: {
      id: purchaseOrderId,
      organizationId,
    },
    include: {
      supplier: true,
      purchaseOrderItems: {
        include: {
          product: true,
        },
      },
    },
  });
};

export const createPurchaseOrder = async (
  data: CreatePurchaseOrderInput,
  organizationId: string,
) => {
  const supplier = await prisma.supplier.findFirst({
    where: {
      id: data.supplierId,
      organizationId,
    },
  });

  const items = data.items;

  const products = await Promise.all(
    items.map((item) =>
      prisma.product.findFirst({
        where: {
          id: item.productId,
          organizationId,
        },
      }),
    ),
  );

  if (!supplier || products.some((product) => !product)) {
    return null;
  }

  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  return prisma.purchaseOrder.create({
    data: {
      total,
      supplierId: data.supplierId,
      purchaseOrderItems: {
        create: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      },
      organizationId,
    },
    include: {
      supplier: true,
      purchaseOrderItems: {
        include: {
          product: true,
        },
      },
    },
  });
};

export const updatePurchaseOrderStatus = async (
  purchaseOrderId: string,
  organizationId: string,
  data: UpdatePurchaseOrderStatusInput,
) => {
  const statusTransitions: Record<PurchaseOrderStatus, PurchaseOrderStatus[]> =
    {
      DRAFT: ["ORDERED", "CANCELLED"],
      ORDERED: ["PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED"],
      PARTIALLY_RECEIVED: ["RECEIVED", "CANCELLED"],
      RECEIVED: [],
      CANCELLED: [],
    };

  const purchaseOrder = await prisma.purchaseOrder.findFirst({
    where: {
      id: purchaseOrderId,
      organizationId,
    },
    select: {
      status: true,
    },
  });

  if (!purchaseOrder) {
    return null;
  }

  const currentStatus = purchaseOrder.status;
  const newStatus = data.status;

  const allowedStatuses = statusTransitions[currentStatus];

  const isTransitionAllowed = allowedStatuses.includes(newStatus);

  if (!isTransitionAllowed) {
    return false;
  }

  return prisma.purchaseOrder.update({
    where: {
      id: purchaseOrderId,
      organizationId,
    },
    data: {
      status: newStatus,
    },
  });
};

export const receivePurchaseOrder = async (
  purchaseOrderId: string,
  organizationId: string,
  data: ReceivePurchaseOrderInput,
) => {
  const purchaseOrder = await prisma.purchaseOrder.findFirst({
    where: {
      id: purchaseOrderId,
      organizationId,
    },
    include: {
      purchaseOrderItems: true,
    },
  });

  if (!purchaseOrder) {
    return null;
  }

  if (
    purchaseOrder.status !== "ORDERED" &&
    purchaseOrder.status !== "PARTIALLY_RECEIVED"
  ) {
    return false;
  }

  const orderProductIds = new Set(
    purchaseOrder.purchaseOrderItems.map((item) => item.productId),
  );

  const allProductsExist = data.items.every((item) =>
    orderProductIds.has(item.productId),
  );

  if (!allProductsExist) {
    return false;
  }

  const hasExcessQuantity = data.items.some((receivedItem) => {
    const product = purchaseOrder.purchaseOrderItems.find(
      (item) => item.productId === receivedItem.productId,
    );

    if (!product) {
      return false;
    }

    const balance = product.quantity - product.receivedQuantity;

    return receivedItem.quantity > balance;
  });

  if (hasExcessQuantity) {
    return false;
  }

  const allItemsReceived = purchaseOrder.purchaseOrderItems.every(
    (orderItem) => {
      const receivedItem = data.items.find(
        (item) => item.productId === orderItem.productId,
      );

      const newReceivedQuantity =
        orderItem.receivedQuantity + (receivedItem?.quantity ?? 0);

      return newReceivedQuantity === orderItem.quantity;
    },
  );

  const newStatus = allItemsReceived ? "RECEIVED" : "PARTIALLY_RECEIVED";

  return prisma.$transaction(async (tx) => {
    for (const receivedItem of data.items) {
      const orderItem = purchaseOrder.purchaseOrderItems.find(
        (item) => item.productId === receivedItem.productId,
      );

      if (!orderItem) {
        throw new Error("Purchase order item not found");
      }

      await tx.product.update({
        where: {
          id: receivedItem.productId,
        },
        data: {
          quantity: {
            increment: receivedItem.quantity,
          },
          purchasePrice: orderItem.unitPrice,
        },
      });

      await tx.purchaseOrderItem.update({
        where: {
          purchaseOrderId_productId: {
            purchaseOrderId,
            productId: receivedItem.productId,
          },
        },
        data: {
          receivedQuantity: {
            increment: receivedItem.quantity,
          },
        },
      });

      await tx.stockMovement.create({
        data: {
          type: "IN",
          quantity: receivedItem.quantity,
          productId: receivedItem.productId,
          organizationId,
          purchaseOrderId,
        },
      });
    }

    return tx.purchaseOrder.update({
      where: {
        id: purchaseOrderId,
      },
      data: {
        status: newStatus,
        receivedAt: allItemsReceived ? new Date() : null,
      },
      include: {
        purchaseOrderItems: {
          include: {
            product: true,
          },
        },
      },
    });
  });
};
