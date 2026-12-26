
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../config/prisma.js";
import argon2 from "argon2";
import { sendEmail } from "../config/email.js";

const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

const PASSWORD_RESET_EXPIRY_MS = 30 * 60 * 1000;

const isStrongPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    password.length <= 128 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

const passwordRequirementsMessage =
  "Password must be 8–128 characters and include uppercase, lowercase, a number, and a special character.";

const clearSessionCookie = (res) => {
  res.clearCookie("axis_hub_session", cookieOptions);
};

// ==========================================
// GET CURRENT LOGGED-IN USER
// ==========================================

export const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

// ==========================================
// UPDATE ACCOUNT PROFILE
// ==========================================

export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;

    if (
      typeof firstName !== "string" ||
      typeof lastName !== "string" ||
      typeof phone !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();
    const cleanPhone = phone.trim();

    if (!cleanFirstName || !cleanLastName || !cleanPhone) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (
      cleanFirstName.length > 75 ||
      cleanLastName.length > 75
    ) {
      return res.status(400).json({
        success: false,
        message: "Names cannot exceed 75 characters.",
      });
    }

    const phoneRegex = /^\+?[0-9\s().-]{7,20}$/;

    if (!phoneRegex.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
    }

    const existingPhone = await prisma.user.findFirst({
      where: {
        phone: cleanPhone,
        NOT: {
          id: req.user.id,
        },
      },
      select: {
        id: true,
      },
    });

    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "This phone number is already registered.",
      });
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: req.user.id,
      },
      data: {
        fullName: `${cleanFirstName} ${cleanLastName}`,
        phone: cleanPhone,
      },
      include: {
        role: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role.name,
      },
    });

  } catch (error) {
    console.error("Profile update error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This phone number is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update your profile.",
    });
  }
};


// ==========================================
// LOGIN
// ==========================================

export const login = async (req, res) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const password =
      typeof req.body.password === "string"
        ? req.body.password
        : "";

    const rememberMe = req.body.rememberMe === true;

    if (!email || !password || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email and password.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    // Use the same response for unknown email and incorrect password.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const now = new Date();

    if (user.lockedUntil && user.lockedUntil > now) {
      return res.status(429).json({
        success: false,
        message: "Your account is temporarily locked. Please try again later.",
      });
    }

    let passwordMatches = false;

    try {
      passwordMatches = await argon2.verify(
        user.passwordHash,
        password
      );
    } catch {
      passwordMatches = false;
    }

    if (!passwordMatches) {
      const failedAttempts = user.failedLoginAttempts + 1;
      const shouldLock = failedAttempts >= 5;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: shouldLock ? 0 : failedAttempts,
          lockedUntil: shouldLock
            ? new Date(Date.now() + 15 * 60 * 1000)
            : null,
        },
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (
      !user.emailVerifiedAt ||
      user.status !== "ACTIVE" ||
      !user.isActive
    ) {
      return res.status(403).json({
        success: false,
        message: !user.emailVerifiedAt
          ? "Please verify your email before signing in."
          : "Your account is inactive. Please contact your administrator.",
      });
    }

    const rawSessionToken = randomBytes(32).toString("hex");
    const sessionTokenHash = hashToken(rawSessionToken);

    const sessionDuration = rememberMe
      ? 7 * 24 * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;

    const expiresAt = new Date(Date.now() + sessionDuration);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });

      await tx.session.create({
        data: {
          userId: user.id,
          tokenHash: sessionTokenHash,
          expiresAt,
          lastActivityAt: now,
          ipAddress: req.ip?.slice(0, 45) || null,
          userAgent: req.get("user-agent")?.slice(0, 500) || null,
        },
      });
    });

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("axis_hub_session", rawSessionToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role.name,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to sign in. Please try again.",
    });
  }
};


// ==========================================
// LOGOUT
// ==========================================

export const logout = async (req, res) => {
  try {
    const rawToken = req.cookies?.axis_hub_session;

    if (rawToken) {
      await prisma.session.updateMany({
        where: {
          tokenHash: hashToken(rawToken),
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    }

    res.clearCookie("axis_hub_session", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });

  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log out.",
    });
  }
};

// ==========================================
// FORGOT PASSWORD
// ==========================================

export const forgotPassword = async (req, res) => {
  const genericResponse = {
    success: true,
    message:
      "If an account exists with that email address, a password reset link will be sent.",
  };

  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(200).json(genericResponse);
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fullName: true,
        isActive: true,
        status: true,
        emailVerifiedAt: true,
      },
    });

    if (
      !user ||
      !user.isActive ||
      user.status !== "ACTIVE" ||
      !user.emailVerifiedAt
    ) {
      return res.status(200).json(genericResponse);
    }

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);

    const expiresAt = new Date(
      Date.now() + PASSWORD_RESET_EXPIRY_MS
    );

    // Invalidate previous unused reset links.
    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
      }),

      prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      }),
    ]);

    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      throw new Error("FRONTEND_URL is missing in .env");
    }

    const resetLink =
      `${frontendUrl.replace(/\/$/, "")}/reset-password?token=${rawToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: "Reset your Axis Hub password",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px;">
            <h2>Password Reset Request</h2>

<p>Hello ${escapeHtml(user.fullName)},</p>
            <p>
              We received a request to reset your Axis Hub account password.
            </p>

            <p>
              <a
                href="${resetLink}"
                style="display: inline-block; padding: 12px 22px; background: #1976d2; color: white; text-decoration: none; border-radius: 6px;"
              >
                Reset Password
              </a>
            </p>

            <p>This link expires in 30 minutes and can only be used once.</p>

            <p>If you did not request this change, you can ignore this email.</p>

            <p>Regards,<br />Axis Hub Team</p>
          </div>
        `,
      });
    } catch (emailError) {
      // Do not leave a usable reset token when delivery fails.
      await prisma.passwordResetToken.deleteMany({
        where: { tokenHash },
      });

      throw emailError;
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error("Forgot password error:", error);

    // Keep the response generic to avoid exposing account information.
    return res.status(200).json(genericResponse);
  }
};

// ==========================================
// RESET PASSWORD
// ==========================================

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (
      typeof token !== "string" ||
      !token ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: passwordRequirementsMessage,
      });
    }

    const tokenHash = hashToken(token);
    const now = new Date();

    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt ||
      resetRecord.expiresAt <= now
    ) {
      return res.status(400).json({
        success: false,
        message: "This password reset link is invalid or expired. Please request a new one.",
      });
    }

    const newPasswordHash = await argon2.hash(newPassword);

    await prisma.$transaction(async (tx) => {
      // Claim the token only if it is still unused and unexpired.
      const tokenUpdate = await tx.passwordResetToken.updateMany({
        where: {
          id: resetRecord.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: {
          usedAt: now,
        },
      });

      if (tokenUpdate.count !== 1) {
        throw new Error("RESET_TOKEN_ALREADY_USED");
      }

      await tx.user.update({
        where: { id: resetRecord.userId },
        data: {
          passwordHash: newPasswordHash,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });

      // Revoke every existing login session.
      await tx.session.updateMany({
        where: {
          userId: resetRecord.userId,
          revokedAt: null,
        },
        data: {
          revokedAt: now,
        },
      });

      // Invalidate every other reset link for this account.
      await tx.passwordResetToken.updateMany({
        where: {
          userId: resetRecord.userId,
          usedAt: null,
        },
        data: {
          usedAt: now,
        },
      });
    });

    clearSessionCookie(res);

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please sign in with your new password.",
    });
  } catch (error) {
    if (error.message === "RESET_TOKEN_ALREADY_USED") {
      return res.status(400).json({
        success: false,
        message: "This password reset link is invalid or expired. Please request a new one.",
      });
    }

    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset your password. Please try again.",
    });
  }
};

// ==========================================
// CHANGE PASSWORD - AUTHENTICATED USER
// ==========================================

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all password fields.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirmation do not match.",
      });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: passwordRequirementsMessage,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    const currentPasswordMatches = await argon2.verify(
      user.passwordHash,
      currentPassword
    );

    if (!currentPasswordMatches) {
      return res.status(400).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "Your new password must be different from your current password.",
      });
    }

    const newPasswordHash = await argon2.hash(newPassword);
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newPasswordHash,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });

      await tx.session.updateMany({
        where: {
          userId: user.id,
          revokedAt: null,
        },
        data: {
          revokedAt: now,
        },
      });

      await tx.passwordResetToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
        data: {
          usedAt: now,
        },
      });
    });

    clearSessionCookie(res);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please sign in again with your new password.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change your password. Please try again.",
    });
  }
};
