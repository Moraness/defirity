import type { Request, Response } from "express";
import { Prisma } from "../generated/prisma/client.js";
import { LoginSchema, RegisterSchema } from "../types/auth.types.js";
import { loginUser, registerUser } from "../services/auth.service.js";
import { generateAccessToken } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";

export const register = async (req: Request, res: Response) => {
  const validationResult = RegisterSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const result = await registerUser(validationResult.data);
    const accessToken = generateAccessToken(result.user.id);

    return res.status(201).json({
      ...result,
      accessToken,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }
  }
};

export const login = async (req: Request, res: Response) => {
  const validationResult = LoginSchema.safeParse(req.body);

  if (!validationResult.success) {
    return res.status(400).json({
      message: "Incorrect data",
      errors: validationResult.error.issues,
    });
  }

  try {
    const user = await loginUser(validationResult.data);

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const accessToken = generateAccessToken(user.id);

    return res.status(200).json({
      user,
      accessToken,
    });
  } catch (error) {
    console.error("Login error", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user!.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        memberships: {
          select: {
            role: true,
            organization: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error("Get current user error", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
