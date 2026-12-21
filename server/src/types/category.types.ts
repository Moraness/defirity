import { z } from "zod";

export const CreateCategorySchema = z.object({
  name: z.string().trim().min(1).max(50),
});

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = CreateCategorySchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided",
  },
);

export type UpdateCategoryInput = z.infer<typeof UpdateCategorySchema>;
