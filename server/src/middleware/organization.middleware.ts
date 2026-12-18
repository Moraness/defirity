import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";

export const requireOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const organizationId = req.headers["x-organization-id"];
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  if (typeof organizationId !== "string") {
    return res.status(400).json({
      message: "Organization ID is required",
    });
  }

  try {
    const membership = await prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    });

    if (!membership) {
      return res.status(403).json({
        message: "You do not have access to this organization",
      });
    }

    req.organization = {
      id: membership.organizationId,
      role: membership.role,
    };

    return next();
  } catch (error) {
    console.error("Organization authorization error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
