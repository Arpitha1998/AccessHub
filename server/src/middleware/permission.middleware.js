
import { prisma } from "../config/prisma.js";

export const requirePermission = (...requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user?.role) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      const role = await prisma.role.findUnique({
        where: { name: req.user.role },
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      });

      if (!role) {
        return res.status(403).json({
          success: false,
          message: "Role not found.",
        });
      }

      const grantedPermissions = new Set(
        role.permissions.map((item) => item.permission.key)
      );

      const allowed = requiredPermissions.every((permission) =>
        grantedPermissions.has(permission)
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action.",
        });
      }

      return next();
    } catch (error) {
      console.error("Permission middleware error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to verify permissions.",
      });
    }
  };
};

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user?.role) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action.",
      });
    }

    return next();
  };
};
