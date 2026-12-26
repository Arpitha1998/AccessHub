
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";

import { useAuth } from "../contex/AuthContex";

const API_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

interface ManagedUser {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    role: string | { name: string };
    status: string;
    isActive: boolean;
    emailVerifiedAt?: string | null;
    createdAt?: string;
}

interface UserForm {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    isActive: boolean;
}

// interface Pagination {
//     page: number;
//     pageSize: number;
//     total: number;
//     totalPages: number;
// }

const emptyForm: UserForm = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "USER",
    isActive: true,
};

async function apiRequest<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data as T;
}

function getRoleName(role: ManagedUser["role"]) {
    return typeof role === "string" ? role : role?.name || "";
}

function splitFullName(fullName: string) {
    const parts = fullName.trim().split(/\s+/);

    return {
        firstName: parts[0] || "",
        lastName: parts.slice(1).join(" "),
    };
}

function getAccountLabel(user: ManagedUser) {
    if (user.status === "PENDING_VERIFICATION") {
        return "Pending verification";
    }

    if (user.status === "ACTIVE" && user.isActive) {
    return "Active";
  }

    return "Inactive";
}

export default function UsersPage() {
    const { user: currentUser } = useAuth();

    const currentRole = currentUser?.role || "";
    const isSuperAdmin = currentRole === "SUPER_ADMIN";
    const canCreateUsers =
        currentRole === "SUPER_ADMIN" || currentRole === "ADMIN";
    const canEditUsers =
        currentRole === "SUPER_ADMIN" || currentRole === "ADMIN";
    const canDeleteUsers = isSuperAdmin;

    const [users, setUsers] = useState<ManagedUser[]>([]);
    const [availableRoles, setAvailableRoles] = useState<string[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [totalUsers, setTotalUsers] = useState(0);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
    const [form, setForm] = useState<UserForm>(emptyForm);

    const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);
    const [deleting, setDeleting] = useState(false);

    const loadRoles = useCallback(async () => {
        try {
            const data = await apiRequest<any>("/api/users/roles");
            const roles = data.roles || data.data?.roles || [];

            setAvailableRoles(
                roles.map((role: any) =>
                    typeof role === "string" ? role : role.name
                )
            );
        } catch (err) {
            console.error("Unable to load assignable roles:", err);
        }
    }, []);

    const loadUsers = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const params = new URLSearchParams({
                page: String(page + 1),
                pageSize: String(pageSize),
            });

            if (search.trim()) {
                params.set("search", search.trim());
            }

            const data = await apiRequest<any>(`/api/users?${params.toString()}`);

            const resultUsers = data.users || data.data?.users || [];
            const pagination = data.pagination || data.data?.pagination || {};

            setUsers(resultUsers);
            setTotalUsers(
                Number(pagination.total ?? pagination.totalUsers ?? resultUsers.length)
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to load users."
            );
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, search]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    useEffect(() => {
        loadRoles();
    }, [loadRoles]);

    const roleOptions = useMemo(() => {
        if (availableRoles.length) return availableRoles;

        return isSuperAdmin
            ? ["ADMIN", "MANAGER", "USER"]
            : ["MANAGER", "USER"];
    }, [availableRoles, isSuperAdmin]);

    const openCreateDialog = () => {
        setEditingUser(null);
        setForm({
            ...emptyForm,
            role: roleOptions[0] || "USER",
        });
        setError("");
        setSuccess("");
        setDialogOpen(true);
    };

    const openEditDialog = (selectedUser: ManagedUser) => {
        const names = splitFullName(selectedUser.fullName);

        setEditingUser(selectedUser);
        setForm({
            firstName: names.firstName,
            lastName: names.lastName,
            email: selectedUser.email,
            phone: selectedUser.phone,
            role: getRoleName(selectedUser.role),
            isActive: selectedUser.isActive,
        });

        setError("");
        setSuccess("");
        setDialogOpen(true);
    };

    const closeDialog = () => {
        if (saving) return;
        setDialogOpen(false);
        setEditingUser(null);
    };

    const updateForm = (field: keyof UserForm, value: string | boolean) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSearch = () => {
        setPage(0);
        setSearch(searchInput.trim());
    };

    const handleSubmit = async () => {
        setError("");
        setSuccess("");

        if (
            !form.firstName.trim() ||
            !form.lastName.trim() ||
            !form.email.trim() ||
            !form.phone.trim() ||
            !form.role
        ) {
            setError("Please complete all required fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        const payload = {
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            role: form.role,
            ...(editingUser ? { isActive: form.isActive } : {}),
        };

        setSaving(true);

        try {
            if (editingUser) {
                await apiRequest(`/api/users/${editingUser.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });

                setSuccess("User details updated successfully.");
            } else {
                await apiRequest("/api/users", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });

                setSuccess(
                    "Invitation sent successfully. The user must verify their email and set their password."
                );
            }

            setDialogOpen(false);
            setEditingUser(null);
            await loadUsers();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to save user."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;

        setDeleting(true);
        setError("");
        setSuccess("");

        try {
            await apiRequest(`/api/users/${deleteTarget.id}`, {
                method: "DELETE",
            });

            setDeleteTarget(null);
            setSuccess("User deleted successfully.");

            if (users.length === 1 && page > 0) {
                setPage((previous) => previous - 1);
            } else {
                await loadUsers();
            }
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to delete user."
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Box>
            <Stack
                sx={{
                    direction: { xs: "column", sm: "row" },
                    alignItems: { xs: "stretch", sm: "center" },
                    justifyContent: "space-between",
                    spacing: 2,
                    mb: 3
                }}

            >
                <Box>
                    <Typography sx={{
                        variant: "h5", fontWeight: 700
                    }} >
                        User Management
                    </Typography>
                    <Typography color="text.secondary" variant="body2">
                        Manage user accounts, roles and access.
                    </Typography>
                </Box>

                {canCreateUsers && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openCreateDialog}
                    >
                        Add User
                    </Button>
                )}
            </Stack>

            {error && !dialogOpen && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert
                    severity="success"
                    onClose={() => setSuccess("")}
                    sx={{ mb: 2 }}
                >
                    {success}
                </Alert>
            )}

            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1.5}
                >
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Search name, email or phone"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") handleSearch();
                        }}
                    />

                    <Button
                        variant="contained"
                        startIcon={<SearchIcon />}
                        onClick={handleSearch}
                    >
                        Search
                    </Button>

                    <Tooltip title="Refresh users">
                        <IconButton
                            onClick={loadUsers}
                            disabled={loading}
                            aria-label="Refresh users"
                        >
                            <RefreshIcon />
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Paper>

            <Paper variant="outlined">
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>First Name</TableCell>
                                <TableCell>Last Name</TableCell>
                                <TableCell>Phone</TableCell>
                                <TableCell>Email</TableCell>
                                <TableCell>Role</TableCell>
                                <TableCell>Account Status</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                                        <CircularProgress size={28} />
                                        <Typography sx={{
                                            variant: "body2", mt: 1
                                        }}
                                        >
                                            Loading users...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : users.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                                        <Typography color="text.secondary">
                                            No users found.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users.map((item) => {
                                    const names = splitFullName(item.fullName);
                                    const roleName = getRoleName(item.role);
                                    const statusLabel = getAccountLabel(item);

                                    return (
                                        <TableRow hover key={item.id}>
                                            <TableCell>{names.firstName}</TableCell>
                                            <TableCell>{names.lastName || "—"}</TableCell>
                                            <TableCell>{item.phone}</TableCell>
                                            <TableCell>{item.email}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    size="small"
                                                    label={roleName?.replace(/_/g, " ")}
                                                    variant="outlined"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    size="small"
                                                    label={statusLabel}
                                                    color={
                                                        statusLabel === "Active"
                                                            ? "success"
                                                            : statusLabel === "Inactive"
                                                                ? "default"
                                                                : "warning"
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                <Stack
                                                    sx={{
                                                        direction: "row",
                                                        justifyContent: "center",
                                                        spacing: 0.5
                                                    }}

                                                >
                                                    {canEditUsers && (
                                                        <Tooltip title="Edit user">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => openEditDialog(item)}
                                                                aria-label={`Edit ${item.fullName}`}
                                                            >
                                                                <EditIcon fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    )}

                                                    {canDeleteUsers && (
                                                        <Tooltip title="Delete user">
                                                            <span>
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => setDeleteTarget(item)}
                                                                    disabled={item.id === currentUser?.id}
                                                                    aria-label={`Delete ${item.fullName}`}
                                                                >
                                                                    <DeleteIcon fontSize="small" />
                                                                </IconButton>
                                                            </span>
                                                        </Tooltip>
                                                    )}
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    component="div"
                    count={totalUsers}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    rowsPerPage={pageSize}
                    onRowsPerPageChange={(event) => {
                        setPageSize(Number(event.target.value));
                        setPage(0);
                    }}
                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                />
            </Paper>

            {/* Add / Edit User Dialog */}
            <Dialog
                open={dialogOpen}
                onClose={closeDialog}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>
                    {editingUser ? "Edit User" : "Add New User"}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error" onClose={() => setError("")}>
                                {error}
                            </Alert>
                        )}

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField
                                fullWidth
                                required
                                label="First Name"
                                value={form.firstName}
                                onChange={(event) =>
                                    updateForm("firstName", event.target.value)
                                }
                            />

                            <TextField
                                fullWidth
                                required
                                label="Last Name"
                                value={form.lastName}
                                onChange={(event) =>
                                    updateForm("lastName", event.target.value)
                                }
                            />
                        </Stack>

                        <TextField
                            fullWidth
                            required
                            label="Email"
                            type="email"
                            value={form.email}
                            onChange={(event) =>
                                updateForm("email", event.target.value)
                            }
                            helperText={
                                editingUser
                                    ? "Changing the email address requires email verification."
                                    : "An invitation link will be sent to this email."
                            }
                        />

                        <TextField
                            fullWidth
                            required
                            label="Phone"
                            value={form.phone}
                            onChange={(event) =>
                                updateForm("phone", event.target.value)
                            }
                        />

                        <FormControl fullWidth>
                            <InputLabel id="user-role-label">Role</InputLabel>
                            <Select
                                labelId="user-role-label"
                                label="Role"
                                value={form.role}
                                onChange={(event) =>
                                    updateForm("role", event.target.value)
                                }
                            >
                                {roleOptions.map((role) => (
                                    <MenuItem value={role} key={role}>
                                        {role?.replace(/_/g, " ")}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {editingUser && (
                            <FormControl fullWidth>
                                <InputLabel id="user-status-label">
                                    Account Status
                                </InputLabel>
                                <Select
                                    labelId="user-status-label"
                                    label="Account Status"
                                    value={form.isActive ? "ACTIVE" : "INACTIVE"}
                                    onChange={(event) =>
                                        updateForm("isActive", event.target.value === "ACTIVE")
                                    }
                                >
                                    <MenuItem value="ACTIVE">Active</MenuItem>
                                    <MenuItem value="INACTIVE">Inactive</MenuItem>
                                </Select>
                            </FormControl>
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={closeDialog} disabled={saving}>
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleSubmit}
                        disabled={saving}
                    >
                        {saving ? (
                            <CircularProgress size={20} color="inherit" />
                        ) : editingUser ? (
                            "Save Changes"
                        ) : (
                            "Send Invitation"
                        )}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog
                open={Boolean(deleteTarget)}
                onClose={() => !deleting && setDeleteTarget(null)}
            >
                <DialogTitle>Delete User</DialogTitle>

                <DialogContent>
                    <Typography>
                        Are you sure you want to delete{" "}
                        <strong>{deleteTarget?.fullName}</strong>?
                    </Typography>
                    <Typography sx={{
                        variant: "body2", color: "text.secondary", mt: 1
                    }}>
                        This action cannot be undone. The user's active sessions will
                        also be invalidated.
                    </Typography>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={() => setDeleteTarget(null)}
                        disabled={deleting}
                    >
                        Cancel
                    </Button>

                    <Button
                        color="error"
                        variant="contained"
                        onClick={handleDelete}
                        disabled={deleting}
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
