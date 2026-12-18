import { z } from "zod";

export const CreateProductSchema = z.object({
  name: z.string().trim().min(1),
  sku: z.string().trim().min(1),
  quantity: z.number().int().min(0).optional(),
  minQuantity: z.number().int().min(0).optional(),
  purchasePrice: z.number().positive(),
  categoryId: z.string().uuid().nullable().optional(),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;

export const UpdateProductSchema = CreateProductSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    },
  );

export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;