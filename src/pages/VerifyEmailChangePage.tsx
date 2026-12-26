
import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
import { useNavigate, useSearchParams } from "react-router-dom";

const API_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function VerifyEmailChangePage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token") || "";

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [verified, setVerified] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function verifyEmail() {
            if (!token) {
                setError("Email verification token is missing.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `${API_URL}/api/users/verify-email-change`,
                    {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ token }),
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Email verification failed.");
                }

                if (!cancelled) setVerified(true);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Email verification failed."
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        verifyEmail();

        return () => {
            cancelled = true;
        };
    }, [token]);

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "grid",
                placeItems: "center",
                p: 2,
                bgcolor: "background.default",
            }}
        >
            <Paper sx={{ width: "100%", maxWidth: 440, p: 4 }} elevation={3}>
                <Stack spacing={2}>
                    <Typography sx={{
                        variant: "h5",
                        fontWeight: 700
                    }} >
                        Email Verification
                    </Typography>

                    {loading ? (
                        <Stack sx={{ alignItems: "center", spacing: 2 }} >
                            <CircularProgress />
                            <Typography color="text.secondary">
                                Verifying your email address...
                            </Typography>
                        </Stack>
                    ) : verified ? (
                        <>
                            <Alert severity="success">
                                Your email address has been verified successfully.
                            </Alert>
                            <Typography variant="body2" color="text.secondary">
                                Please log in again using your updated email address.
                            </Typography>
                            <Button variant="contained" onClick={() => navigate("/login")}>
                                Go to Login
                            </Button>
                        </>
                    ) : (
                        <>
                            <Alert severity="error">{error}</Alert>
                            <Button variant="outlined" onClick={() => navigate("/login")}>
                                Go to Login
                            </Button>
                        </>
                    )}
                </Stack>
            </Paper>
        </Box>
    );
}
