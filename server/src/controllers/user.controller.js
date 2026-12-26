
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

const escapeHtml = (value = "") =>
    String(value).replace(/[&<>"']/g, (character) => ({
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

const nameSchema = z.string().trim().min(1).max(75);

const emailSchema = z
    .string()
    .trim()
    .email()
    .max(191)
    .transform((value) => value.toLowerCase());

const phoneSchema = z
    .string()
    .trim()
    .min(7)
    .max(32)
    .regex(/^\+?[0-9\s().-]{7,32}$/);

const getAssignableRoleNames = (actorRole) => {
    if (actorRole === "SUPER_ADMIN") {
        return ["ADMIN", "MANAGER", "USER"];
    }

    if (actorRole === "ADMIN") {
        return ["MANAGER", "USER"];
    }

    return [];
};

const publicUserSelect = {
    id: true,
    fullName: true,
    email: true,
    phone: true,
    isActive: true,
    status: true,
    emailVerifiedAt: true,
    createdAt: true,
    updatedAt: true,
    role: {
        select: {
            id: true,
            name: true,
        },
    },
};

const makeInvitationLink = (token) => {
    const clientUrl = (
        process.env.CLIENT_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");

    return `${clientUrl}/accept-invitation?token=${encodeURIComponent(token)}`;
};

const makeEmailVerificationLink = (token) => {
    const clientUrl = (
        process.env.CLIENT_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");

    return `${clientUrl}/verify-email-change?token=${encodeURIComponent(token)}`;
};

// ==========================================
// 1. LIST USERS - SEARCH + PAGINATION
// ==========================================

export const listUsers = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

        const pageSize = Math.min(
            100,
            Math.max(1, Number.parseInt(req.query.pageSize, 10) || 10)
        );

        const search =
            typeof req.query.search === "string"
                ? req.query.search.trim()
                : "";

        const roleFilter =
            typeof req.query.role === "string" ? req.query.role : "";

        const statusFilter =
            typeof req.query.status === "string" ? req.query.status : "";

        const where = {};

        if (search) {
            where.OR = [
                { fullName: { contains: search } },
                { email: { contains: search } },
                { phone: { contains: search } },
            ];
        }

        if (roleFilter) {
            where.role = {
                is: { name: roleFilter },
            };
        }

        if (statusFilter === "ACTIVE") {
            where.isActive = true;
            where.status = "ACTIVE";
        } else if (statusFilter === "INACTIVE") {
            where.isActive = false;
        } else if (statusFilter === "PENDING_VERIFICATION") {
            where.status = "PENDING_VERIFICATION";
        }

        const [total, users] = await prisma.$transaction([
            prisma.user.count({ where }),

            prisma.user.findMany({
                where,
                select: publicUserSelect,
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
        ]);

        return res.status(200).json({
            success: true,
            users,
            pagination: {
                page,
                pageSize,
                total,
                totalPages: Math.ceil(total / pageSize),
                hasNextPage: page * pageSize < total,
                hasPreviousPage: page > 1,
            },
        });
    } catch (error) {
        console.error("List users error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve users.",
        });
    }
};

// ==========================================
// 2. AVAILABLE ROLES
// ==========================================

export const getAssignableRoles = async (req, res) => {
    try {
        const allowedRoles = getAssignableRoleNames(req.user.role);
        const roles = await prisma.role.findMany({
            where: {
                name: { in: allowedRoles },
            },
            select: {
                id: true,
                name: true,
                description: true,
            },
            orderBy: { name: "asc" },
        });

        return res.status(200).json({
            success: true,
            roles,
        });
    } catch (error) {
        console.error("Get assignable roles error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve available roles.",
        });
    }
};


// ==========================================
// 3. GET SINGLE USER
// ==========================================

export const getUserById = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.params.id },
            select: publicUserSelect,
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        return res.status(200).json({
            success: true,
            user,
        });
    } catch (error) {
        console.error("Get user error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve user.",
        });
    }
};

// ==========================================
// 4. CREATE USER + EMAIL INVITATION
// ==========================================

export const createUser = async (req, res) => {
    try {
        const schema = z.object({
            firstName: nameSchema,
            lastName: nameSchema,
            email: emailSchema,
            phone: phoneSchema,
            role: z.enum(["ADMIN", "MANAGER", "USER"]),
        });

        const validation = schema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid user details.",
                errors: validation.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
            });
        }

        const { firstName, lastName, email, phone, role } = validation.data;

        const allowedRoles = getAssignableRoleNames(req.user.role);

        if (!allowedRoles.includes(role)) {
            return res.status(403).json({
                success: false,
                message: "You cannot assign this role.",
            });
        }

        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [{ email }, { phone }],
            },
            select: {
                email: true,
                phone: true,
            },
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message:
                    existingUser.email === email
                        ? "This email address is already registered."
                        : "This phone number is already registered.",
            });
        }

        const roleRecord = await prisma.role.findUnique({
            where: { name: role },
        });

        if (!roleRecord) {
            return res.status(400).json({
                success: false,
                message: "Selected role does not exist.",
            });
        }

        // The random password is never sent to the user.
        // The user creates their own password through the invitation.
        const temporaryPassword = randomBytes(48).toString("hex");
        const passwordHash = await argon2.hash(temporaryPassword);

        const rawToken = randomBytes(32).toString("hex");
        const tokenHash = hashToken(rawToken);
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        const fullName = `${firstName} ${lastName}`.trim();

        const user = await prisma.$transaction(async (tx) => {
            const createdUser = await tx.user.create({
                data: {
                    fullName,
                    email,
                    phone,
                    passwordHash,
                    roleId: roleRecord.id,
                    isActive: false,
                    status: "PENDING_VERIFICATION",
                },
            });

            await tx.emailVerificationToken.create({
                data: {
                    userId: createdUser.id,
                    tokenHash,
                    expiresAt,
                },
            });

            return createdUser;
        });

        try {
            const invitationLink = makeInvitationLink(rawToken);

            await sendEmail({
                to: email,
                subject: "AccessHub - Your account invitation",
                html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Welcome to AccessHub, ${escapeHtml(fullName)}!</h2>
            <p>An administrator has created an account for you.</p>
            <p>Click below to verify your email and create your password.</p>
            <a href="${invitationLink}"
               style="display:inline-block;padding:12px 24px;
               background:#1976d2;color:#fff;text-decoration:none;
               border-radius:5px;">
              Accept Invitation
            </a>
            <p>This invitation expires in 24 hours.</p>
            <p>If you were not expecting this invitation, ignore this email.</p>
          </div>
        `,
            });
        } catch (emailError) {
            console.error("User invitation email failed:", emailError);

            await prisma.user.delete({
                where: { id: user.id },
            });

            return res.status(503).json({
                success: false,
                message: "Unable to send the invitation email. Please try again.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "User created. An invitation email has been sent.",
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role,
                status: user.status,
            },
        });
    } catch (error) {
        console.error("Create user error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email address or phone number already exists.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to create user.",
        });
    }
};

// ==========================================
// 5. ACCEPT INVITATION + SET PASSWORD
// ==========================================

export const acceptInvitation = async (req, res) => {
    try {
        const validation = z.object({
            token: z.string().regex(/^[a-f0-9]{64}$/i),
            password: passwordSchema,
        }).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid invitation details or password.",
                errors: validation.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
            });
        }

        const { token, password } = validation.data;
        const tokenHash = hashToken(token);
        const now = new Date();

        const invitation = await prisma.emailVerificationToken.findUnique({
            where: { tokenHash },
            include: {
                user: {
                    include: { role: true },
                },
            },
        });

        if (
            !invitation ||
            invitation.consumedAt ||
            invitation.expiresAt <= now ||
            invitation.user.status !== "PENDING_VERIFICATION" ||
            invitation.user.emailVerifiedAt
        ) {
            return res.status(400).json({
                success: false,
                message: "Invitation is invalid, expired or already used.",
            });
        }

        invitation.user.role.name === "SUPER_ADMIN"

        const passwordHash = await argon2.hash(password);

        const result = await prisma.$transaction(async (tx) => {
            const consumed = await tx.emailVerificationToken.updateMany({
                where: {
                    id: invitation.id,
                    consumedAt: null,
                    expiresAt: { gt: now },
                },
                data: { consumedAt: now },
            });

            if (consumed.count !== 1) {
                throw new Error("INVITATION_ALREADY_USED");
            }

            return tx.user.update({
                where: { id: invitation.userId },
                data: {
                    passwordHash,
                    emailVerifiedAt: now,
                    isActive: true,
                    status: "ACTIVE",
                    failedLoginAttempts: 0,
                    lockedUntil: null,
                },
                select: publicUserSelect,
            });
        });

        return res.status(200).json({
            success: true,
            message: "Invitation accepted. You can now sign in.",
            user: result,
        });
    } catch (error) {
        if (error.message === "INVITATION_ALREADY_USED") {
            return res.status(400).json({
                success: false,
                message: "Invitation is invalid, expired or already used.",
            });
        }

        console.error("Accept invitation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to accept invitation.",
        });
    }
};

// ==========================================
// 6. UPDATE USER
// ==========================================

export const updateUser = async (req, res) => {
    try {
        const schema = z.object({
            firstName: nameSchema.optional(),
            lastName: nameSchema.optional(),
            email: emailSchema.optional(),
            phone: phoneSchema.optional(),
            role: z.enum(["ADMIN", "MANAGER", "USER"]).optional(),
            isActive: z.boolean().optional(),
        }).refine(
            (data) => Object.keys(data).length > 0,
            { message: "Provide at least one field to update." }
        );

        const validation = schema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid update details.",
                errors: validation.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
            });
        }

        const input = validation.data;

        const existingUser = await prisma.user.findUnique({
            where: { id: req.params.id },
            include: { role: true },
        });

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        if (input.role) {
            const allowedRoles = getAssignableRoleNames(req.user.role);

            if (!allowedRoles.includes(input.role)) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot assign this role.",
                });
            }
        }

        const newEmail = input.email ?? existingUser.email;
        const newPhone = input.phone ?? existingUser.phone;

        const emailChanged = newEmail !== existingUser.email;
        const phoneChanged = newPhone !== existingUser.phone;

        if (emailChanged || phoneChanged) {
            const duplicate = await prisma.user.findFirst({
                where: {
                    id: { not: existingUser.id },
                    OR: [
                        ...(emailChanged ? [{ email: newEmail }] : []),
                        ...(phoneChanged ? [{ phone: newPhone }] : []),
                    ],
                },
                select: { email: true, phone: true },
            });

            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message:
                        duplicate.email === newEmail && emailChanged
                            ? "This email address is already registered."
                            : "This phone number is already registered.",
                });
            }
        }

        let roleId = existingUser.roleId;

        if (input.role && input.role !== existingUser.role.name) {
            const roleRecord = await prisma.role.findUnique({
                where: { name: input.role },
            });

            if (!roleRecord) {
                return res.status(400).json({
                    success: false,
                    message: "Selected role does not exist.",
                });
            }

            roleId = roleRecord.id;
        }

        const firstName =
            input.firstName ??
            existingUser.fullName.trim().split(/\s+/)[0];

        const lastName =
            input.lastName ??
            existingUser.fullName.trim().split(/\s+/).slice(1).join(" ");

        if (!lastName) {
            return res.status(400).json({
                success: false,
                message: "Last name is required.",
            });
        }

        const rawToken = emailChanged
            ? randomBytes(32).toString("hex")
            : null;

        if (input.isActive === true && !existingUser.emailVerifiedAt) {
            return res.status(400).json({
                success: false,
                message: "This user must verify their email before activation.",
            });
        }

        const updateData = {
            fullName: `${firstName} ${lastName}`.trim(),
            email: newEmail,
            phone: newPhone,
            roleId,
        };

        if (emailChanged) {
            updateData.emailVerifiedAt = null;
            updateData.isActive = false;
            updateData.status = "PENDING_VERIFICATION";
        } else if (input.isActive !== undefined) {
            updateData.isActive = input.isActive;
            updateData.status = input.isActive ? "ACTIVE" : "INACTIVE";
        }

        if (phoneChanged) {
            updateData.phoneVerifiedAt = null;
        }

        const updatedUser = await prisma.$transaction(async (tx) => {
            const updated = await tx.user.update({
                where: { id: existingUser.id },
                data: updateData,
                select: publicUserSelect,
            });

            // Revoke sessions after email, role or active-state changes.
            if (
                emailChanged ||
                roleId !== existingUser.roleId ||
                input.isActive === false
            ) {
                await tx.session.updateMany({
                    where: {
                        userId: existingUser.id,
                        revokedAt: null,
                    },
                    data: { revokedAt: new Date() },
                });
            }

            if (emailChanged) {
                await tx.emailVerificationToken.updateMany({
                    where: {
                        userId: existingUser.id,
                        consumedAt: null,
                    },
                    data: { consumedAt: new Date() },
                });

                await tx.emailVerificationToken.create({
                    data: {
                        userId: existingUser.id,
                        tokenHash: hashToken(rawToken),
                        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
                    },
                });
            }

            return updated;
        });

        if (emailChanged) {
            try {
                await sendEmail({
                    to: newEmail,
                    subject: "AccessHub - Verify your new email address",
                    html: `
            <div style="font-family:Arial,sans-serif;padding:20px;">
              <h2>Verify your new email address</h2>
              <p>Hello ${escapeHtml(updatedUser.fullName)},</p>
              <p>Please verify your new email address using the link below.</p>
              <a href="${makeEmailVerificationLink(rawToken)}"
                 style="display:inline-block;padding:12px 24px;
                 background:#1976d2;color:#fff;text-decoration:none;
                 border-radius:5px;">
                Verify Email
              </a>
              <p>This link expires in 30 minutes.</p>
            </div>
          `,
                });
            } catch (emailError) {
                console.error("Email change verification email failed:", emailError);

                return res.status(503).json({
                    success: false,
                    message: "User was updated, but verification email could not be sent. Contact support to resend it.",
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: emailChanged
                ? "User updated. The new email must be verified before the account can be used."
                : "User updated successfully.",
            user: updatedUser,
        });
    } catch (error) {
        console.error("Update user error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email address or phone number already exists.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to update user.",
        });
    }
};

// ==========================================
// 7. VERIFY CHANGED EMAIL
// ==========================================

export const verifyEmailChange = async (req, res) => {
    try {
        const token =
            typeof req.body.token === "string" ? req.body.token : "";

        if (!/^[a-f0-9]{64}$/i.test(token)) {
            return res.status(400).json({
                success: false,
                message: "Invalid verification token.",
            });
        }

        const tokenHash = hashToken(token);
        const now = new Date();

        const verification = await prisma.emailVerificationToken.findUnique({
            where: { tokenHash },
            include: {
                user: {
                    include: { role: true },
                },
            },
        });

        verification.user.role.name === "SUPER_ADMIN" ||
            verification.user.status !== "PENDING_VERIFICATION"

        if (
            !verification ||
            verification.consumedAt ||
            verification.expiresAt <= now ||
            verification.user.emailVerifiedAt
        ) {
            return res.status(400).json({
                success: false,
                message: "Verification link is invalid, expired or already used.",
            });
        }

        await prisma.$transaction(async (tx) => {
            const consumed = await tx.emailVerificationToken.updateMany({
                where: {
                    id: verification.id,
                    consumedAt: null,
                    expiresAt: { gt: now },
                },
                data: { consumedAt: now },
            });

            if (consumed.count !== 1) {
                throw new Error("VERIFICATION_ALREADY_USED");
            }

            await tx.user.update({
                where: { id: verification.userId },
                data: {
                    emailVerifiedAt: now,
                    isActive: true,
                    status: "ACTIVE",
                },
            });
        });

        return res.status(200).json({
            success: true,
            message: "Email verified successfully. Please sign in again.",
        });
    } catch (error) {
        if (error.message === "VERIFICATION_ALREADY_USED") {
            return res.status(400).json({
                success: false,
                message: "Verification link is invalid, expired or already used.",
            });
        }

        console.error("Verify changed email error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify the email address.",
        });
    }
};

// ==========================================
// 8. DELETE USER - SUPER ADMIN ONLY
// ==========================================

export const deleteUser = async (req, res) => {
    try {
        const targetId = req.params.id;

        if (targetId === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account.",
            });
        }

        await prisma.$transaction(async (tx) => {
            // Serialize deletion checks using the setup-state row.
            await tx.$queryRaw`
        SELECT id
        FROM initial_setup_state
        WHERE id = 1
        FOR UPDATE
      `;

            const target = await tx.user.findUnique({
                where: { id: targetId },
                include: { role: true },
            });

            if (!target) {
                throw new Error("USER_NOT_FOUND");
            }

            if (
                target.role.name === "SUPER_ADMIN" &&
                target.isActive &&
                target.status === "ACTIVE"
            ) {
                const activeSuperAdminCount = await tx.user.count({
                    where: {
                        role: { 
                            is : {name: "SUPER_ADMIN" },
                        },
                        isActive: true,
                        status: "ACTIVE",
                        emailVerifiedAt: { not: null },
                    },
                });

                if (activeSuperAdminCount <= 1) {
                    throw new Error("LAST_ACTIVE_SUPER_ADMIN");
                }
            }

            // Related sessions and verification tokens use Cascade relations.
            await tx.user.delete({
                where: { id: targetId },
            });
        });

        return res.status(200).json({
            success: true,
            message: "User deleted successfully.",
        });
    } catch (error) {
        if (error.message === "USER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        if (error.message === "LAST_ACTIVE_SUPER_ADMIN") {
            return res.status(400).json({
                success: false,
                message: "The last active Super Admin cannot be deleted.",
            });
        }

        console.error("Delete user error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete user.",
        });
    }
};
