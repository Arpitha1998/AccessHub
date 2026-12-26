
import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import {
  Visibility,
  VisibilityOff,
  ArrowForward,
  HubOutlined,
  PersonAddAlt1,
} from '@mui/icons-material';

import { routes } from '../config/site';
import { plans } from '../data/plans';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

interface RegisterForm {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  setupCompleted?: boolean;
  registrationAvailable?: boolean;
}

export default function RegisterPage() {
  const [params] = useSearchParams();
  const plan = plans.find((p) => p.id === params.get('plan'));

  const [form, setForm] = useState<RegisterForm>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingSetup, setIsCheckingSetup] = useState(true);
  const [registrationAvailable, setRegistrationAvailable] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterForm, string>>>({});
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  useEffect(() => {
    const checkSetupStatus = async () => {
      try {
        const response = await fetch(`${API_URL}/api/setup/status`, {
          credentials: 'include',
        });

        const data: ApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to check registration status.');
        }

        setRegistrationAvailable(data.registrationAvailable === true);

        if (!data.registrationAvailable) {
          setMessage({
            type: 'info',
            text: 'Initial Super Admin registration is unavailable. The workspace may already be configured or a registration is pending.',
          });
        }
      } catch (error) {
        setMessage({
          type: 'error',
          text: error instanceof Error
            ? error.message
            : 'Unable to connect to the server.',
        });
      } finally {
        setIsCheckingSetup(false);
      }
    };

    checkSetupStatus();
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }));

    setMessage(null);
  };

  const validateForm = () => {
    const newErrors: Partial<Record<keyof RegisterForm, string>> = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (form.fullName.trim().length < 2) {
      newErrors.fullName = 'Name must contain at least 2 characters';
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (form.phone.trim().length < 7 || form.phone.trim().length > 32) {
      newErrors.phone = 'Enter a valid phone number';
    }

    if (!form.password) {
      newErrors.password = 'Password is required';
    } else if (form.password.length < 8) {
      newErrors.password = 'Minimum 8 characters required';
    } else if (form.password.length > 128) {
      newErrors.password = 'Maximum 128 characters allowed';
    } else if (!/[A-Z]/.test(form.password)) {
      newErrors.password = 'Include at least one uppercase letter';
    } else if (!/[a-z]/.test(form.password)) {
      newErrors.password = 'Include at least one lowercase letter';
    } else if (!/[0-9]/.test(form.password)) {
      newErrors.password = 'Include at least one number';
    } else if (!/[^A-Za-z0-9]/.test(form.password)) {
      newErrors.password = 'Include at least one special character';
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/setup/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Registration failed. Please try again.');
      }

      setRegistrationAvailable(false);

      setMessage({
        type: 'success',
        text: data.message || 'Registration successful. Please check your email to verify your account.',
      });

      setForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'background.default',
        py: { xs: 2, md: 5 },
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={0}
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: '0.85fr 1.15fr',
            },
            overflow: 'hidden',
            border: 1,
            borderColor: 'divider',
            borderRadius: 4,
            minHeight: { md: 650 },
            boxShadow: '0 20px 60px rgba(20,43,70,0.07)',
          }}
        >
          {/* Branding Section */}

          <Box
            sx={{
              background: (theme) =>
                `linear-gradient(145deg, ${theme.palette.secondary.main}, ${theme.palette.primary.dark})`,
              color: '#FFFFFF',
              p: { xs: 3, sm: 5, md: 6 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: { xs: 230, md: 'auto' },
            }}
          >
            <Stack
              sx={{
                direction: "row",
                alignItems: "center",
                spacing: 1.5
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.15)',
                }}
              >
                <HubOutlined fontSize="large" />
              </Box>

              <Typography variant="h3">Axis Hub</Typography>
            </Stack>

            <Box sx={{ my: { xs: 3, md: 0 }, maxWidth: 400 }}>
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '2.2rem', md: '3.5rem' },
                  lineHeight: 1.12,
                  mb: 2,
                }}
              >
                Build your workspace.
                <br />
                Lead with control.
              </Typography>

              <Typography
                variant="body1"
                sx={{ color: 'rgba(255,255,255,0.75)' }}
              >
                Set up your Axis Hub workspace and manage your people,
                teams and operations from one centralized platform.
              </Typography>
            </Box>

            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255,255,255,0.6)',
                letterSpacing: 1,
              }}
            >
              YOUR WORKSPACE. YOUR CONTROL.
            </Typography>
          </Box>

          {/* Registration Form */}

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: { xs: 3, sm: 5, md: 6 },
              bgcolor: 'background.paper',
            }}
          >
            <Box sx={{ width: '100%', maxWidth: 440 }}>
              <Box sx={{ mb: 3 }}>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: 'action.hover',
                    color: 'primary.main',
                    borderRadius: 2,
                    mb: 2,
                  }}
                >
                  <PersonAddAlt1 />
                </Box>

                <Typography variant="h2" sx={{ mb: 1 }}>
                  Create Super Admin Account
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Enter your details to complete the initial Axis Hub setup.
                </Typography>

                {plan && (
                  <Typography sx={{ mt: 1, fontWeight: 600 }}>
                    Selected plan: {plan.name}
                  </Typography>
                )}
              </Box>

              {message && (
                <Alert severity={message.type} sx={{ mb: 3 }}>
                  {message.text}
                </Alert>
              )}

              {isCheckingSetup ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
                  <CircularProgress />
                </Box>
              ) : registrationAvailable ? (
                <Box component="form" onSubmit={handleSubmit} noValidate>
                  <Stack spacing={2}>
                    <TextField
                      fullWidth
                      label="Full Name"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={form.fullName}
                      onChange={handleChange}
                      error={Boolean(errors.fullName)}
                      helperText={errors.fullName}
                      autoComplete="name"
                      disabled={isSubmitting}
                    />

                    <TextField
                      fullWidth
                      label="Email Address"
                      name="email"
                      type="email"
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={handleChange}
                      error={Boolean(errors.email)}
                      helperText={errors.email}
                      autoComplete="email"
                      disabled={isSubmitting}
                    />

                    <TextField
                      fullWidth
                      label="Phone Number"
                      name="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={form.phone}
                      onChange={handleChange}
                      error={Boolean(errors.phone)}
                      helperText={errors.phone}
                      autoComplete="tel"
                      disabled={isSubmitting}
                    />

                    <TextField
                      fullWidth
                      label="Password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a password"
                      value={form.password}
                      onChange={handleChange}
                      error={Boolean(errors.password)}
                      helperText={errors.password || 'Use at least 8 characters'}
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                edge="end"
                                onClick={() => setShowPassword((previous) => !previous)}
                                aria-label="Toggle password visibility"
                              >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Confirm Password"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter your password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      error={Boolean(errors.confirmPassword)}
                      helperText={errors.confirmPassword}
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                edge="end"
                                onClick={() =>
                                  setShowConfirmPassword((previous) => !previous)
                                }
                                aria-label="Toggle confirm password visibility"
                              >
                                {showConfirmPassword
                                  ? <VisibilityOff />
                                  : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />

                    <Button
                      type="submit"
                      variant="contained"
                      fullWidth
                      size="large"
                      disabled={isSubmitting}
                      endIcon={!isSubmitting && <ArrowForward />}
                      sx={{ mt: 1 }}
                    >
                      {isSubmitting ? (
                        <CircularProgress size={23} color="inherit" />
                      ) : (
                        'Create Super Admin Account'
                      )}
                    </Button>
                  </Stack>
                </Box>
              ) : null}

              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Already have an account?{' '}
                  <Box
                    component={Link}
                    to={routes.login}
                    sx={{
                      color: 'primary.main',
                      fontWeight: 600,
                      textDecoration: 'none',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    Sign in
                  </Box>
                </Typography>
              </Box>

              <Typography
                variant="caption"
                sx={{
                  mt: 4,
                  textAlign: 'center',
                  color: 'text.secondary',
                  display: 'block',
                }}
              >
                © {new Date().getFullYear()} Axis Hub. All rights reserved.
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
