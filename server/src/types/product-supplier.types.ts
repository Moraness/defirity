import { z } from "zod";

export const CreateProductSupplierSchema = z.object({
  supplierId: z.string().uuid(),
  productId: z.string().uuid(),
  supplierPrice: z.number().positive(),
});

export type CreateProductSupplierInput = z.infer<
  typeof CreateProductSupplierSchema
>;

export const UpdateProductSupplierSchema = z.object({
  supplierPrice: z.number().positive(),
});

export type UpdateProductSupplierInput = z.infer<
  typeof UpdateProductSupplierSchema
>;
