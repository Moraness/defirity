import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireOrganization } from "../middleware/organization.middleware.js";
import {
  getPurchaseOrders,
  getPurchaseOrder,
  createPurchaseOrder,
  updatePurchaseOrderStatus,
  receivePurchaseOrder,
} from "../controllers/purchase-orders.controller.js";

const router = express.Router();

router.use(authenticate, requireOrganization);

router.get("/", getPurchaseOrders);
router.get("/:id", getPurchaseOrder);
router.post("/", createPurchaseOrder);
router.patch("/:id/status", updatePurchaseOrderStatus);
router.post("/:id/receive", receivePurchaseOrder);

export default router;
