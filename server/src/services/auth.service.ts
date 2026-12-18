import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import type { loginInput, RegisterInput } from "../types/auth.types.js";
import { email } from "zod";

export const registerUser = async (data: RegisterInput) => {
  const passwordHash = await bcrypt.hash(data.password, 12);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    const organization = await tx.organization.create({
      data: {
        name: data.organizationName,
      },
    });

    const membership = await tx.organizationMember.create({
      data: {
        userId: user.id,
        organizationId: organization.id,
        role: "OWNER",
      },
      select: {
        role: true,
      },
    });

    return {
      user,
      organization,
      role: membership.role,
    };
  });

  return result;
};

export const loginUser = async (data: loginInput) => {
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (!user) {
    return null;
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
};
