
import { createHash } from "node:crypto";
import { prisma } from "../config/prisma.js";

const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");

export const authenticateUser = async (req, res, next) => {
  try {
    const rawToken = req.cookies?.axis_hub_session;

    if (!rawToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const tokenHash = hashToken(rawToken);
    const now = new Date();

    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: { role: true },
        },
      },
    });

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= now ||
      !session.user.isActive ||
      session.user.status !== "ACTIVE" ||
      !session.user.emailVerifiedAt
    ) {
      return res.status(401).json({
        success: false,
        message: "Your session is invalid or expired. Please sign in again.",
      });
    }

    req.user = {
      id: session.user.id,
      fullName: session.user.fullName,
      email: session.user.email,
      phone: session.user.phone,
      role: session.user.role.name,
    };

    req.sessionRecord = session;

    await prisma.session.update({
      where: { id: session.id },
      data: { lastActivityAt: now },
    });

    return next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to authenticate your session.",
    });
  }
};
