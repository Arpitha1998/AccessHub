
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';

const API_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setMessage('');

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/forgot-password`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: cleanEmail }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to process your request.');
      }

      setMessage(
        data.message ||
          'If an account exists with that email address, a reset link will be sent.'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'background.default',
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            border: 1,
            borderColor: 'divider',
            borderRadius: 4,
            boxShadow: '0 20px 60px rgba(20,43,70,0.07)',
          }}
        >
          <Box
            sx={{
              width: 50,
              height: 50,
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'action.hover',
              color: 'primary.main',
              borderRadius: 2,
              mb: 3,
            }}
          >
            <LockResetOutlinedIcon fontSize="large" />
          </Box>

          <Typography sx={{ variant:"h4", fontWeight:800}} gutterBottom>
            Forgot Password?
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Enter your registered email address. If your account is eligible,
            we'll send you a link to reset your password.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {message && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {message}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.5}>
              <TextField
                label="Email Address"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                fullWidth
                disabled={loading}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
              >
                {loading ? (
                  <CircularProgress size={23} color="inherit" />
                ) : (
                  'Send Reset Link'
                )}
              </Button>
            </Stack>
          </Box>

          <Button
            component={Link}
            to="/login"
            startIcon={<ArrowBackIcon />}
            sx={{ mt: 3 }}
          >
            Back to Login
          </Button>
        </Paper>
      </Container>
    </Box>
  );
}
