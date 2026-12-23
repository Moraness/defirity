import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireOrganization } from "../middleware/organization.middleware.js";
import {
  getProductSuppliers,
  getProductSupplier,
  createProductSupplier,
  updateProductSupplier,
  deleteProductSupplier,
} from "../controllers/product-suppliers.controller.js";

const router = express.Router();

router.use(authenticate, requireOrganization);

router.get("/", getProductSuppliers);
router.get("/:productId", getProductSupplier);
router.post("/", createProductSupplier);
router.patch("/:productId/:supplierId", updateProductSupplier);
router.delete("/:productId/:supplierId", deleteProductSupplier);

export default router;
