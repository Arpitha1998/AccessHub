
import { prisma } from "../src/config/prisma.js";

// ==========================================
// 1. SYSTEM ROLES
// ==========================================

const roles = [
    {
        name: "SUPER_ADMIN",
        description: "Full system access and administration",
    },
    {
        name: "ADMIN",
        description: "Administrative access to manage users and operations",
    },
    {
        name: "MANAGER",
        description: "Access to manage assigned users and resources",
    },
    {
        name: "USER",
        description: "Standard user access",
    },
];

// ==========================================
// 2. SYSTEM PERMISSIONS
// ==========================================

const permissions = [
    {
        key: "DASHBOARD_ACCESS",
        description: "Access the application dashboard",
    },
    {
        key: "USER_CREATE",
        description: "Create new users",
    },
    {
        key: "USER_READ",
        description: "View user information",
    },
    {
        key: "USER_UPDATE",
        description: "Update user information",
    },
    {
        key: "USER_DELETE",
        description: "Delete users",
    },
    {
        key: "ROLE_READ",
        description: "View available roles",
    },
    {
        key: "ROLE_ASSIGN",
        description: "Assign roles to users",
    },
    {
        key: "PERMISSION_READ",
        description: "View available permissions",
    },
    {
        key: "PROFILE_READ",
        description: "View user profile",
    },
    {
        key: "PROFILE_UPDATE",
        description: "Update user profile",
    },
    {
        key: "SESSION_READ",
        description: "View active sessions",
    },
    {
        key: "SESSION_REVOKE",
        description: "Revoke active sessions",
    },
];

// ==========================================
// 3. ROLE-PERMISSION MAPPING
// ==========================================

const rolePermissionMap = {
    SUPER_ADMIN: permissions.map((permission) => permission.key),

    ADMIN: [
        "DASHBOARD_ACCESS",
        "USER_CREATE",
        "USER_READ",
        "USER_UPDATE",
        "ROLE_READ",
        "PERMISSION_READ",
        "PROFILE_READ",
        "PROFILE_UPDATE",
        "SESSION_READ",
        "SESSION_REVOKE",
    ],

    MANAGER: [
        "DASHBOARD_ACCESS",
        "USER_READ",
        "USER_UPDATE",
        "PROFILE_READ",
        "PROFILE_UPDATE",
    ],

    USER: [
        "DASHBOARD_ACCESS",
        "PROFILE_READ",
        "PROFILE_UPDATE",
    ],
};

// ==========================================
// 4. SEED DATABASE
// ==========================================

async function seedDatabase() {
    console.log("\nStarting Axis Hub database seeding...\n");

    await prisma.$transaction(
        async (tx) => {
            // --------------------------------------
            // Create or update roles
            // --------------------------------------

            const roleRecords = {};

            for (const role of roles) {
                const record = await tx.role.upsert({
                    where: {
                        name: role.name,
                    },
                    update: {
                        description: role.description,
                        isSystem: true,
                    },
                    create: {
                        name: role.name,
                        description: role.description,
                        isSystem: true,
                    },
                });

                roleRecords[role.name] = record;

                console.log(`Role initialized: ${role.name}`);
            }

            // --------------------------------------
            // Create or update permissions
            // --------------------------------------

            const permissionRecords = {};

            for (const permission of permissions) {
                const record = await tx.permission.upsert({
                    where: {
                        key: permission.key,
                    },
                    update: {
                        description: permission.description,
                    },
                    create: {
                        key: permission.key,
                        description: permission.description,
                    },
                });

                permissionRecords[permission.key] = record;

                console.log(`Permission initialized: ${permission.key}`);
            }

            // --------------------------------------
            // Map permissions to roles
            // --------------------------------------

            let mappingCount = 0;

            for (const [roleName, permissionKeys] of Object.entries(
                rolePermissionMap
            )) {
                const role = roleRecords[roleName];

                for (const permissionKey of permissionKeys) {
                    const permission = permissionRecords[permissionKey];

                    await tx.rolePermission.upsert({
                        where: {
                            roleId_permissionId: {
                                roleId: role.id,
                                permissionId: permission.id,
                            },
                        },
                        update: {},
                        create: {
                            roleId: role.id,
                            permissionId: permission.id,
                        },
                    });

                    mappingCount++;
                }

                console.log(
                    `Permissions mapped to role: ${roleName}`
                );
            }

            // --------------------------------------
            // Initialize initial setup state
            // --------------------------------------

            await tx.initialSetupState.upsert({
                where: {
                    id: 1,
                },
                update: {},
                create: {
                    id: 1,
                    superAdminCreated: false,
                },
            });

            console.log("Initial setup state initialized.");

            console.log("\nDatabase seeding completed successfully!");
            console.log("------------------------------------------");
            console.log(`Roles initialized: ${roles.length}`);
            console.log(`Permissions initialized: ${permissions.length}`);
            console.log(`Role-permission mappings ensured: ${mappingCount}`);
            console.log("------------------------------------------\n");
        },
        {
            maxWait: 20000,
            timeout: 60000,
        }
    );
}

// ==========================================
// 5. EXECUTION
// ==========================================

try {
    await seedDatabase();
} catch (error) {
    console.error("\nDatabase seeding failed:", error);
    process.exitCode = 1;
} finally {
    await prisma.$disconnect();
}
