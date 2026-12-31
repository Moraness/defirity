import { z } from "zod";

export const CreateStockMovementSchema = z.object({
  type: z.enum(["IN", "OUT", "ADJUSTMENT_IN", "ADJUSTMENT_OUT"]),
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  reason: z.string().optional(),
});

export type CreateStockMovementInput = z.infer<
  typeof CreateStockMovementSchema
>;

export const GetStockMovementsQuerySchema = z
  .object({
    productId: z.string().uuid().optional(),
    type: z.enum(["IN", "OUT", "ADJUSTMENT_IN", "ADJUSTMENT_OUT"]).optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
  })
  .refine(
    (data) => {
      if (data.from && data.to) {
        return data.from <= data.to;
      }

      return true;
    },
    {
      message: "'from' date must be before or equal to 'to' date",
      path: ["from"],
    },
  );

export type GetStockMovementsQuery = z.infer<
  typeof GetStockMovementsQuerySchema
>;
