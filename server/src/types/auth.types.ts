import { email, z } from "zod";

export const RegisterSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
  organizationName: z.string().trim().min(2).max(100),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLocaleLowerCase()),
  password: z.string().min(1),
});

export type loginInput = z.infer<typeof LoginSchema>;