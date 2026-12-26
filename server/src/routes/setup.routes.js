
import express from "express";
import { rateLimit } from "express-rate-limit";
import {
  getSetupStatus,
  registerSuperAdmin,
  verifySuperAdminEmail,
} from "../controllers/setup.controller.js";

const router = express.Router();

// Limit registration attempts.
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again later.",
  },
});

// Limit verification attempts.
const verificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many verification attempts. Please try again later.",
  },
});

router.get("/status", getSetupStatus);

router.post(
  "/register",
  registrationLimiter,
  registerSuperAdmin
);

router.get(
  "/verify-email",
  verificationLimiter,
  verifySuperAdminEmail
);

export default router;
