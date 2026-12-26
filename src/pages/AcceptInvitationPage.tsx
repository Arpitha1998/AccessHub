import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';

const API_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export default function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const validatePassword = () => {
    if (password.length < 8 || password.length > 128) {
      return 'Password must contain between 8 and 128 characters.';
    }

    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter.';
    }

    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter.';
    }

    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number.';
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      return 'Password must contain at least one special character.';
    }

    if (password !== confirmPassword) {
      return 'Passwords do not match.';
    }

    return '';
  };

  const handleSubmit = async () => {
    setError('');

    if (!token) {
      setError(
        'Invitation token is missing. Please open the invitation link from your email.',
      );
      return;
    }

    const validationError = validatePassword();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/users/accept-invitation`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token,
            password,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to accept invitation.',
        );
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to accept invitation. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        bgcolor: 'background.default',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: '100%',
          maxWidth: 440,
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
        }}
      >
        <Stack spacing={2}>
          <Typography sx={{ variant : "h5",  fontWeight : 700}}>
            Set Your Password
          </Typography>

          <Typography color="text.secondary" variant="body2">
            Create a password to activate your AccessHub account.
          </Typography>

          {!token && !success && (
            <Alert severity="error">
              Invitation token is missing. Please use the link in your
              invitation email.
            </Alert>
          )}

          {success ? (
            <>
              <Alert severity="success">
                Your invitation has been accepted and your account is
                activated. You can now log in using your email and new
                password.
              </Alert>

              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate('/login', { replace: true })}
              >
                Go to Login
              </Button>
            </>
          ) : (
            <>
              {error && <Alert severity="error">{error}</Alert>}

              <TextField
                fullWidth
                label="New Password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                disabled={loading || !token}
              />

              <TextField
                fullWidth
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                autoComplete="new-password"
                disabled={loading || !token}
              />

              <Typography variant="caption" color="text.secondary">
                Use at least 8 characters, including uppercase and
                lowercase letters, a number, and a special character.
              </Typography>

              <Button
                fullWidth
                variant="contained"
                onClick={handleSubmit}
                disabled={loading || !token}
              >
                {loading ? (
                  <CircularProgress size={22} color="inherit" />
                ) : (
                  'Activate Account'
                )}
              </Button>
            </>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}