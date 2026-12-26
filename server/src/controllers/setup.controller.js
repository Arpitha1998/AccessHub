
import { prisma } from "../config/prisma.js";
import { sendEmail } from "../config/email.js";
import argon2 from "argon2";
import { z } from "zod";
import { createHash, randomBytes } from "node:crypto";

// ==========================================
// HELPERS
// ==========================================

const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);


const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters.")
  .max(128, "Password cannot exceed 128 characters.")
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/[a-z]/, "Password must contain a lowercase letter.")
  .regex(/[0-9]/, "Password must contain a number.")
  .regex(/[^A-Za-z0-9]/, "Password must contain a special character.");

const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(191).transform((value) =>
    value.toLowerCase()
  ),
  phone: z.string().trim().min(7).max(32),
  password: passwordSchema,
});


// ==========================================
// 1. CHECK INITIAL SETUP STATUS
// ==========================================

export const getSetupStatus = async (req, res) => {
  try {
    const setupState = await prisma.initialSetupState.findUnique({
      where: { id: 1 },
    });

    const setupCompleted =
      setupState?.superAdminCreated === true;

    const pendingSuperAdmin = await prisma.user.findFirst({
      where: {
        role: { name: "SUPER_ADMIN" },
        status: "PENDING_VERIFICATION",
        emailVerifiedAt: null,
      },
      select: { id: true },
    });

    return res.status(200).json({
      success: true,
      setupCompleted,
      registrationAvailable:
        !setupCompleted && !pendingSuperAdmin,
    });
  } catch (error) {
    console.error("Initial setup status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check initial setup status.",
    });
  }
};

// ==========================================
// 2. REGISTER INITIAL SUPER ADMIN
// ==========================================

export const registerSuperAdmin = async (req, res) => {
  try {
    const validation = registrationSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid registration details.",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const { fullName, email, phone, password } = validation.data;

    const passwordHash = await argon2.hash(password);

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    const user = await prisma.$transaction(async (tx) => {
      // Lock the setup-state row to prevent concurrent registration.
      const stateRows = await tx.$queryRaw`
        SELECT id
        FROM initial_setup_state
        WHERE id = 1
        FOR UPDATE
      `;

      if (stateRows.length === 0) {
        throw new Error("SETUP_STATE_MISSING");
      }

      const setupState = await tx.initialSetupState.findUnique({
        where: { id: 1 },
      });

      if (setupState.superAdminCreated) {
        throw new Error("SETUP_ALREADY_COMPLETED");
      }

      // Do not allow another pending or verified Super Admin.
      const existingSuperAdmin = await tx.user.findFirst({
        where: {
          role: { name: "SUPER_ADMIN" },
        },
        select: { id: true },
      });

      if (existingSuperAdmin) {
        throw new Error("SUPER_ADMIN_ALREADY_EXISTS");
      }

      const existingUser = await tx.user.findFirst({
        where: {
          OR: [
            { email },
            { phone },
          ],
        },
        select: {
          email: true,
          phone: true,
        },
      });

      if (existingUser) {
        throw new Error(
          existingUser.email === email
            ? "EMAIL_ALREADY_EXISTS"
            : "PHONE_ALREADY_EXISTS"
        );
      }

      const superAdminRole = await tx.role.findUnique({
        where: { name: "SUPER_ADMIN" },
      });

      if (!superAdminRole) {
        throw new Error("SUPER_ADMIN_ROLE_MISSING");
      }

      const newUser = await tx.user.create({
        data: {
          fullName,
          email,
          phone,
          passwordHash,
          roleId: superAdminRole.id,
          isActive: false,
          status: "PENDING_VERIFICATION",
        },
      });

      await tx.emailVerificationToken.create({
        data: {
          userId: newUser.id,
          tokenHash,
          expiresAt,
        },
      });

      return newUser;
    });

    // Send email after the database transaction commits.
    const apiBaseUrl = (
      process.env.API_BASE_URL ||
      `http://localhost:${process.env.PORT || 5000}`
    ).replace(/\/+$/, "");

    const verificationLink =
      `${apiBaseUrl}/api/setup/verify-email?token=${rawToken}`;

    try {
      await sendEmail({
        to: email,
        subject: "Axis Hub - Verify Your Email",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Welcome to Axis Hub, ${escapeHtml(fullName)}!</h2>

            <p>Your initial Super Admin registration has been received.</p>

            <p>Please click the button below to verify your email address.</p>

            <a href="${verificationLink}"
               style="
                 display: inline-block;
                 padding: 12px 24px;
                 background-color: #1976d2;
                 color: white;
                 text-decoration: none;
                 border-radius: 5px;
               ">
              Verify Email
            </a>

            <p>This link expires in 30 minutes.</p>

            <p>If you did not request this registration, please ignore this email.</p>

            <strong>Axis Hub Team</strong>
          </div>
        `,
      });
    } catch (emailError) {
      console.error("Verification email sending failed:", emailError);

      // Remove the pending account and its verification token.
      try {
        await prisma.user.delete({
          where: { id: user.id },
        });
      } catch (cleanupError) {
        console.error("Pending account cleanup failed:", cleanupError);
      }

      return res.status(503).json({
        success: false,
        message: "Unable to send verification email. Please try again.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please check your email to verify your account.",
    });

  } catch (error) {
    console.error("Super Admin registration error:", error);

    const errorResponses = {
      SETUP_STATE_MISSING: [
        503,
        "Initial setup state is missing. Please initialize the database first.",
      ],
      SETUP_ALREADY_COMPLETED: [
        403,
        "Initial setup has already been completed.",
      ],
      SUPER_ADMIN_ALREADY_EXISTS: [
        409,
        "An initial Super Admin registration already exists.",
      ],
      EMAIL_ALREADY_EXISTS: [
        409,
        "This email address is already registered.",
      ],
      PHONE_ALREADY_EXISTS: [
        409,
        "This phone number is already registered.",
      ],
      SUPER_ADMIN_ROLE_MISSING: [
        500,
        "SUPER_ADMIN role is missing. Please run the database seed.",
      ],
    };

    if (errorResponses[error.message]) {
      const [statusCode, message] = errorResponses[error.message];

      return res.status(statusCode).json({
        success: false,
        message,
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to complete Super Admin registration.",
    });
  }
};

// ==========================================
// 3. VERIFY SUPER ADMIN EMAIL
// ==========================================


export const verifySuperAdminEmail = async (req, res) => {
  try {
    const token = req.query.token;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return res.status(400).send("Invalid verification link.");
    }

    const tokenHash = hashToken(token);
    const now = new Date();

    // Generate a session token that will only be sent in the cookie.
    const rawSessionToken = randomBytes(32).toString("hex");
    const sessionTokenHash = hashToken(rawSessionToken);
    const sessionExpiresAt = new Date(
      now.getTime() + 7 * 24 * 60 * 60 * 1000
    );

    const verifiedUser = await prisma.$transaction(async (tx) => {
      const stateRows = await tx.$queryRaw`
        SELECT id
        FROM initial_setup_state
        WHERE id = 1
        FOR UPDATE
      `;

      if (stateRows.length === 0) {
        throw new Error("SETUP_STATE_MISSING");
      }

      const setupState = await tx.initialSetupState.findUnique({
        where: { id: 1 },
      });

      if (setupState.superAdminCreated) {
        throw new Error("SETUP_ALREADY_COMPLETED");
      }

      const verificationToken =
        await tx.emailVerificationToken.findUnique({
          where: { tokenHash },
          include: { user: { include: { role: true } } },
        });

      if (
        !verificationToken ||
        verificationToken.consumedAt ||
        verificationToken.expiresAt <= now
      ) {
        throw new Error("INVALID_OR_EXPIRED_TOKEN");
      }

      if (
        verificationToken.user.status !== "PENDING_VERIFICATION" ||
        verificationToken.user.emailVerifiedAt ||
        verificationToken.user.role.name !== "SUPER_ADMIN"
      ) {
        throw new Error("INVALID_VERIFICATION_ACCOUNT");
      }

      const consumed = await tx.emailVerificationToken.updateMany({
        where: {
          id: verificationToken.id,
          consumedAt: null,
          expiresAt: { gt: now },
        },
        data: { consumedAt: now },
      });

      if (consumed.count !== 1) {
        throw new Error("INVALID_OR_EXPIRED_TOKEN");
      }

      const user = await tx.user.update({
        where: { id: verificationToken.userId },
        data: {
          emailVerifiedAt: now,
          isActive: true,
          status: "ACTIVE",
        },
        include: { role: true },
      });

      await tx.initialSetupState.update({
        where: { id: 1 },
        data: {
          superAdminCreated: true,
          superAdminUserId: user.id,
          setupCompletedAt: now,
        },
      });

      // Store only the hash of the session token.
      await tx.session.create({
        data: {
          userId: user.id,
          tokenHash: sessionTokenHash,
          expiresAt: sessionExpiresAt,
          lastActivityAt: now,
        },
      });

      return user;
    });

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("axis_hub_session", rawSessionToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      expires: sessionExpiresAt,
    });

    const clientUrl = (
      process.env.CLIENT_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");

    console.log(
      `Super Admin email verified and session created for ${verifiedUser.email}`
    );

    return res.redirect(`${clientUrl}/dashboard`);
  } catch (error) {
    console.error("Email verification error:", error);

    const errorResponses = {
      INVALID_OR_EXPIRED_TOKEN: [
        400,
        "Verification link is invalid, expired or already used.",
      ],
      SETUP_ALREADY_COMPLETED: [
        403,
        "Initial setup has already been completed.",
      ],
      SETUP_STATE_MISSING: [
        503,
        "Initial setup state is missing.",
      ],
      INVALID_VERIFICATION_ACCOUNT: [
        400,
        "Invalid verification account.",
      ],
    };

    if (errorResponses[error.message]) {
      const [statusCode, message] = errorResponses[error.message];
      return res.status(statusCode).send(message);
    }

    return res.status(500).send("Unable to verify email address.");
  }
};

