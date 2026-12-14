import { z } from "zod";

export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1),
  quantity: z.number().int().min(0),
  price: z.number().positive(),
});

export const CreateProductSchema = ProductSchema.omit({
  id: true,
});

export type Product = z.infer<typeof ProductSchema>;

export type CreateProductInput = z.infer<typeof CreateProductSchema>;

export const UpdateProductSchema = CreateProductSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided",
  },
);

export type UpdateProduct = z.infer<typeof UpdateProductSchema>;

