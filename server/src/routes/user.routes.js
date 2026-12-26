
import express from "express";
import { rateLimit } from "express-rate-limit";

import { authenticateUser } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/permission.middleware.js";
import { requireRole } from "../middleware/permission.middleware.js";

import {
  acceptInvitation,
  createUser,
  deleteUser,
  getAssignableRoles,
  getUserById,
  listUsers,
  updateUser,
  verifyEmailChange,
} from "../controllers/user.controller.js";

const router = express.Router();

const invitationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

const verificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

// Public endpoints protected by single-use, expiring tokens.
router.post(
  "/accept-invitation",
  invitationLimiter,
  acceptInvitation
);

router.post(
  "/verify-email-change",
  verificationLimiter,
  verifyEmailChange
);

// All remaining endpoints require an authenticated session.
router.use(authenticateUser);

router.get(
  "/",
  requirePermission("USER_READ"),
  listUsers
);

router.get(
  "/roles",
  requirePermission("ROLE_READ"),
  getAssignableRoles
);

router.get(
  "/:id",
  requirePermission("USER_READ"),
  getUserById
);

router.post(
  "/",
  requirePermission("USER_CREATE"),
  createUser
);

router.put(
  "/:id",
  requirePermission("USER_UPDATE"),
  updateUser
);

router.delete(
  "/:id",
  requireRole("SUPER_ADMIN"),
  requirePermission("USER_DELETE"),
  deleteUser
);

export default router;
