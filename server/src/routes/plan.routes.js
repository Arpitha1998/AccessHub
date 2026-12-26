import express from "express";

import {
  getPlans,
  createPlan,
  updatePlan,
  deletePlan,
} from "../controllers/plan.controller.js";

import { authenticateUser } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = express.Router();

const planAccess = [
  authenticateUser,
  requireRole("SUPER_ADMIN", "ADMIN"),
];

// View plans
router.get("/", ...planAccess, getPlans);

// Add plan
router.post("/", ...planAccess, createPlan);

// Edit plan
router.put("/:id", ...planAccess, updatePlan);

// Delete plan
router.delete("/:id", ...planAccess, deletePlan);

export default router;