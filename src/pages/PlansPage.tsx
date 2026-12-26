
import { useCallback, useEffect, useState } from "react";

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
    IconButton,
    MenuItem,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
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

const API_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type BillingCycle = "MONTHLY" | "YEARLY" | "ONE_TIME";
type PlanStatus = "ACTIVE" | "INACTIVE";

interface Plan {
    id: string;
    name: string;
    description: string | null;
    price: number;
    billingCycle: BillingCycle;
    userLimit: number;
    storageLimitGb: number;
    features: string[];
    status: PlanStatus;
    createdAt: string;
    updatedAt: string;
}

interface PlanForm {
    name: string;
    description: string;
    price: string;
    billingCycle: BillingCycle;
    userLimit: string;
    storageLimitGb: string;
    features: string;
    status: PlanStatus;
}

const emptyForm: PlanForm = {
    name: "",
    description: "",
    price: "",
    billingCycle: "MONTHLY",
    userLimit: "5",
    storageLimitGb: "10",
    features: "",
    status: "ACTIVE",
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

function formatBillingCycle(cycle: BillingCycle) {
    switch (cycle) {
        case "MONTHLY":
            return "Monthly";
        case "YEARLY":
            return "Yearly";
        case "ONE_TIME":
            return "One Time";
        default:
            return cycle;
    }
}

function formatPrice(price: number) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(price);
}

export default function PlansPage() {
    const [plans, setPlans] = useState<Plan[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

    const [form, setForm] = useState<PlanForm>(emptyForm);

    const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null);

    const loadPlans = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const params = new URLSearchParams();

            if (search.trim()) {
                params.set("search", search.trim());
            }

            const query = params.toString();

            const data = await apiRequest<{ plans: Plan[] }>(
                `/api/plans${query ? `?${query}` : ""}`
            );

            setPlans(data.plans || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to load plans."
            );
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        loadPlans();
    }, [loadPlans]);

    const updateForm = (field: keyof PlanForm, value: string) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const openCreateDialog = () => {
        setEditingPlan(null);
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setDialogOpen(true);
    };

    const openEditDialog = (plan: Plan) => {
        setEditingPlan(plan);

        setForm({
            name: plan.name,
            description: plan.description || "",
            price: String(plan.price),
            billingCycle: plan.billingCycle,
            userLimit: String(plan.userLimit),
            storageLimitGb: String(plan.storageLimitGb),
            features: plan.features.join("\n"),
            status: plan.status,
        });

        setError("");
        setSuccess("");
        setDialogOpen(true);
    };

    const closeDialog = () => {
        if (saving) return;

        setDialogOpen(false);
        setEditingPlan(null);
    };

    const handleSearch = () => {
        setSearch(searchInput.trim());
    };

    const handleSubmit = async () => {
        setError("");
        setSuccess("");

        if (
            !form.name.trim() ||
            !form.price.trim() ||
            !form.userLimit.trim() ||
            !form.storageLimitGb.trim()
        ) {
            setError("Please complete all required fields.");
            return;
        }

        if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
            setError("Please enter a valid price.");
            return;
        }

        if (
            !Number.isInteger(Number(form.userLimit)) ||
            Number(form.userLimit) < 1
        ) {
            setError("Please enter a valid user limit.");
            return;
        }

        if (
            !Number.isInteger(Number(form.storageLimitGb)) ||
            Number(form.storageLimitGb) < 1
        ) {
            setError("Please enter a valid storage limit.");
            return;
        }

        const features = form.features
            .split("\n")
            .map((feature) => feature.trim())
            .filter(Boolean);

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            billingCycle: form.billingCycle,
            userLimit: Number(form.userLimit),
            storageLimitGb: Number(form.storageLimitGb),
            features,
            status: form.status,
        };

        setSaving(true);

        try {
            if (editingPlan) {
                await apiRequest(`/api/plans/${editingPlan.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });

                setSuccess("Plan updated successfully.");
            } else {
                await apiRequest("/api/plans", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });

                setSuccess("New plan created successfully.");
            }

            setDialogOpen(false);
            setEditingPlan(null);

            await loadPlans();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to save plan."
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
            await apiRequest(`/api/plans/${deleteTarget.id}`, {
                method: "DELETE",
            });

            setDeleteTarget(null);
            setSuccess("Plan deleted successfully.");

            await loadPlans();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to delete plan."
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
                    <Typography sx={{ variant: "h5", fontWeight: 700 }} >
                        Plans Management
                    </Typography>

                    <Typography color="text.secondary" variant="body2">
                        Create, manage and maintain subscription plans.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openCreateDialog}
                >
                    Add Plan
                </Button>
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
                        placeholder="Search plan name or description"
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

                    <Tooltip title="Refresh plans">
                        <span>
                            <IconButton
                                onClick={loadPlans}
                                disabled={loading}
                                aria-label="Refresh plans"
                            >
                                <RefreshIcon />
                            </IconButton>
                        </span>
                    </Tooltip>
                </Stack>
            </Paper>

            <Paper variant="outlined">
                <TableContainer sx={{ overflowX: "auto" }}>
                    <Table sx={{ minWidth: 1050 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Plan Name</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Price</TableCell>
                                <TableCell>Billing Cycle</TableCell>
                                <TableCell>User Limit</TableCell>
                                <TableCell>Storage</TableCell>
                                <TableCell>Features</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                                        <CircularProgress size={28} />
                                        <Typography sx={{ variant: "body2", mt: 1 }}>
                                            Loading plans...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : plans.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                                        <Typography color="text.secondary">
                                            No plans found. Add your first plan to get started.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                plans.map((plan) => (
                                    <TableRow hover key={plan.id}>
                                        <TableCell>
                                            <Typography sx={{ fontWeight: 600 }}>
                                                {plan.name}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>
                                            {plan.description || "—"}
                                        </TableCell>

                                        <TableCell>
                                            <Typography sx={{ fontWeight: 600 }} >
                                                {formatPrice(plan.price)}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>
                                            {formatBillingCycle(plan.billingCycle)}
                                        </TableCell>

                                        <TableCell>{plan.userLimit}</TableCell>

                                        <TableCell>{plan.storageLimitGb} GB</TableCell>

                                        <TableCell>
                                            <Tooltip title={plan.features.join(", ")}>
                                                <Typography variant="body2">
                                                    {plan.features.length} feature(s)
                                                </Typography>
                                            </Tooltip>
                                        </TableCell>

                                        <TableCell>
                                            <Chip
                                                size="small"
                                                label={plan.status}
                                                color={
                                                    plan.status === "ACTIVE"
                                                        ? "success"
                                                        : "default"
                                                }
                                            />
                                        </TableCell>

                                        <TableCell align="center">
                                            <Stack sx={{
                                                direction: "row",
                                                spacing: 0.5,
                                                justifyContent: "center"
                                            }}

                                            >
                                                <Tooltip title="Edit plan">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => openEditDialog(plan)}
                                                        aria-label={`Edit ${plan.name}`}
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>

                                                <Tooltip title="Delete plan">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => setDeleteTarget(plan)}
                                                        aria-label={`Delete ${plan.name}`}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Add / Edit Plan Dialog */}
            <Dialog
                open={dialogOpen}
                onClose={closeDialog}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>
                    {editingPlan ? "Edit Plan" : "Add New Plan"}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error" onClose={() => setError("")}>
                                {error}
                            </Alert>
                        )}

                        <TextField
                            fullWidth
                            required
                            label="Plan Name"
                            value={form.name}
                            onChange={(event) =>
                                updateForm("name", event.target.value)
                            }
                        />

                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            label="Description"
                            value={form.description}
                            onChange={(event) =>
                                updateForm("description", event.target.value)
                            }
                        />

                        <TextField
                            fullWidth
                            required
                            type="number"
                            label="Price (₹)"
                            value={form.price}
                            onChange={(event) =>
                                updateForm("price", event.target.value)
                            }
                            slotProps={{
                                htmlInput: {
                                    min: 1,
                                    step: 1,
                                },
                            }}  />

                        <TextField
                            fullWidth
                            select
                            label="Billing Cycle"
                            value={form.billingCycle}
                            onChange={(event) =>
                                updateForm("billingCycle", event.target.value)
                            }
                        >
                            <MenuItem value="MONTHLY">Monthly</MenuItem>
                            <MenuItem value="YEARLY">Yearly</MenuItem>
                            <MenuItem value="ONE_TIME">One Time</MenuItem>
                        </TextField>

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField
                                fullWidth
                                required
                                type="number"
                                label="User Limit"
                                value={form.userLimit}
                                onChange={(event) =>
                                    updateForm("userLimit", event.target.value)
                                }
                                slotProps={{
                                    htmlInput: {
                                        min: 1,
                                        step: 1,
                                    },
                                }}
                            />

                            <TextField
                                fullWidth
                                required
                                type="number"
                                label="Storage Limit (GB)"
                                value={form.storageLimitGb}
                                onChange={(event) =>
                                    updateForm("storageLimitGb", event.target.value)
                                }
                                slotProps={{
                                    htmlInput: {
                                        min: 1,
                                        step: 1,
                                    },
                                }} />
                        </Stack>

                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Features"
                            placeholder={"Enter one feature per line\nExample:\nUnlimited projects\nEmail support\nReports"}
                            value={form.features}
                            onChange={(event) =>
                                updateForm("features", event.target.value)
                            }
                            helperText="Enter one feature per line."
                        />

                        <TextField
                            fullWidth
                            select
                            label="Plan Status"
                            value={form.status}
                            onChange={(event) =>
                                updateForm("status", event.target.value)
                            }
                        >
                            <MenuItem value="ACTIVE">Active</MenuItem>
                            <MenuItem value="INACTIVE">Inactive</MenuItem>
                        </TextField>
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
                        ) : editingPlan ? (
                            "Save Changes"
                        ) : (
                            "Create Plan"
                        )}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog
                open={Boolean(deleteTarget)}
                onClose={() => !deleting && setDeleteTarget(null)}
            >
                <DialogTitle>Delete Plan</DialogTitle>

                <DialogContent>
                    <Typography>
                        Are you sure you want to delete{" "}
                        <strong>{deleteTarget?.name}</strong>?
                    </Typography>

                    <Typography
                        sx={{
                            variant: "body2",
                            color: "text.secondary",
                            mt: 1
                        }}

                    >
                        This action cannot be undone.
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
