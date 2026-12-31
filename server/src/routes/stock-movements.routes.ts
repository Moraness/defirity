import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireOrganization } from "../middleware/organization.middleware.js";
import {
  getStockMovements,
  getStockMovement,
  createStockMovement,
} from "../controllers/stock-movements.controller.js";

const router = express.Router();

router.use(authenticate, requireOrganization);

router.get("/", getStockMovements);
router.get("/:id", getStockMovement);
router.post("/", createStockMovement);

export default router;
