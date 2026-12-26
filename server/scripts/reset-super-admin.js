
import { prisma } from "../src/config/prisma.js";

const TARGET_EMAIL = process.env.RESET_SUPER_ADMIN_EMAIL?.trim().toLowerCase();

const CONFIRMATION = "DELETE_ACCESSHUB_SUPER_ADMIN";

const mode = process.argv[2];

async function inspectAccount(tx) {
  if (!TARGET_EMAIL) {
    throw new Error("RESET_SUPER_ADMIN_EMAIL is required.");
  }

  const setupState = await tx.initialSetupState.findUnique({
    where: { id: 1 },
  });

  if (!setupState) {
    throw new Error("INITIAL_SETUP_STATE_NOT_FOUND");
  }

  const user = await tx.user.findUnique({
    where: { email: TARGET_EMAIL },
    include: { role: true },
  });

  if (!user) {
    throw new Error("TARGET_USER_NOT_FOUND");
  }

  if (user.role.name !== "SUPER_ADMIN") {
    throw new Error("TARGET_USER_IS_NOT_SUPER_ADMIN");
  }

  // Prevent accidentally leaving another Super Admin behind.
  const superAdminCount = await tx.user.count({
    where: {
      role: { name: "SUPER_ADMIN" },
    },
  });

  if (superAdminCount !== 1) {
    throw new Error(
      `Expected exactly one Super Admin, found ${superAdminCount}.`
    );
  }

  // Do not overwrite a setup reference belonging to another user.
  if (
    setupState.superAdminUserId &&
    setupState.superAdminUserId !== user.id
  ) {
    throw new Error("SETUP_STATE_REFERENCES_ANOTHER_USER");
  }

  const userId = user.id;

  const relatedRecords = {
    sessions: await tx.session.count({
      where: { userId },
    }),

    emailVerificationTokens:
      await tx.emailVerificationToken.count({
        where: { userId },
      }),

    phoneVerificationOTPs:
      await tx.phoneVerificationOTP.count({
        where: { userId },
      }),

    passwordResetTokens:
      await tx.passwordResetToken.count({
        where: { userId },
      }),
  };

  return {
    user,
    setupState,
    relatedRecords,
  };
}

async function previewReset() {
  const result = await prisma.$transaction(async (tx) => {
    return inspectAccount(tx);
  });

  console.log("\n========== RESET PREVIEW ==========\n");

  console.log("Target account:");
  console.log("Name:", result.user.fullName);
  console.log("Email:", result.user.email);
  console.log("Role:", result.user.role.name);
  console.log("User ID:", result.user.id);

  console.log("\nRecords that will be deleted:");

  console.table({
    User: 1,
    Sessions: result.relatedRecords.sessions,
    EmailVerificationTokens:
      result.relatedRecords.emailVerificationTokens,
    PhoneVerificationOTPs:
      result.relatedRecords.phoneVerificationOTPs,
    PasswordResetTokens:
      result.relatedRecords.passwordResetTokens,
  });

  console.log("\nSetup state that will be updated:");
  console.log("superAdminCreated: false");
  console.log("superAdminUserId: null");
  console.log("setupCompletedAt: null");

  console.log("\nPreserved:");
  console.log("- Roles");
  console.log("- Permissions");
  console.log("- Role permissions");
  console.log("- Other users");

  console.log("\nThis was a preview. No records were deleted.");
}

async function executeReset() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error(
      "This reset script can only run with NODE_ENV=development."
    );
  }

  if (
    process.env.CONFIRM_RESET_SUPER_ADMIN !== CONFIRMATION
  ) {
    throw new Error(
      "Explicit reset confirmation is required."
    );
  }

  const result = await prisma.$transaction(
    async (tx) => {
      // Lock setup state to prevent concurrent registration.
      const rows = await tx.$queryRaw`
        SELECT id
        FROM initial_setup_state
        WHERE id = 1
        FOR UPDATE
      `;

      if (rows.length !== 1) {
        throw new Error("INITIAL_SETUP_STATE_NOT_FOUND");
      }

      // Recheck everything inside the transaction.
      const inspection = await inspectAccount(tx);

      const { user, relatedRecords } = inspection;

      console.log("\nRecords being deleted:");
      console.log("User:", user.email);
      console.log("Sessions:", relatedRecords.sessions);
      console.log(
        "Email tokens:",
        relatedRecords.emailVerificationTokens
      );
      console.log(
        "Phone OTPs:",
        relatedRecords.phoneVerificationOTPs
      );
      console.log(
        "Password reset tokens:",
        relatedRecords.passwordResetTokens
      );

      // Database foreign keys have ON DELETE CASCADE.
      // These related records will be deleted automatically.
      await tx.user.delete({
        where: { id: user.id },
      });

      // Update the existing setup record.
      // Do not create a duplicate record.
      await tx.initialSetupState.update({
        where: { id: 1 },
        data: {
          superAdminCreated: false,
          superAdminUserId: null,
          setupCompletedAt: null,
        },
      });

      return {
        deletedEmail: user.email,
        deletedUserId: user.id,
        relatedRecords,
      };
    },
    {
      maxWait: 20000,
      timeout: 60000,
    }
  );

  console.log("\n========== RESET SUCCESSFUL ==========\n");
  console.log("Deleted account:", result.deletedEmail);
  console.log("Deleted user ID:", result.deletedUserId);
  console.log("Initial setup has been reset.");
  console.log("Roles and permissions were preserved.");
}

try {
  if (mode === "--preview") {
    await previewReset();
  } else if (mode === "--execute") {
    await executeReset();
  } else {
    throw new Error(
      "Use --preview or --execute."
    );
  }
} catch (error) {
  console.error("\nReset operation failed:");
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
