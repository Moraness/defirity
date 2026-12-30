import { z } from "zod";

export const PurchaseOrderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
});

export type PurchaseOrderItem = z.infer<typeof PurchaseOrderItemSchema>;

export const CreatePurchaseOrderSchema = z.object({
  supplierId: z.string().uuid(),
  items: z.array(PurchaseOrderItemSchema).min(1),
});

export type CreatePurchaseOrderInput = z.infer<
  typeof CreatePurchaseOrderSchema
>;

export const ReceivePurchaseOrderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

export const ReceivePurchaseOrderSchema = z.object({
  items: z.array(ReceivePurchaseOrderItemSchema).min(1),
}).refine(
  (data) =>
    new Set(data.items.map((item) => item.productId)).size ===
    data.items.length,
  {
    message: "Duplicate products are not allowed",
    path: ["items"],
  },
);

export type ReceivePurchaseOrderInput = z.infer<
  typeof ReceivePurchaseOrderSchema
>;

export const UpdatePurchaseOrderStatusSchema = z.object({
  status: z.enum(["ORDERED", "CANCELLED"]),
});

export type UpdatePurchaseOrderStatusInput = z.infer<
  typeof UpdatePurchaseOrderStatusSchema
>;
