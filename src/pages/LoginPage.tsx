
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contex/AuthContex';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  FormControlLabel,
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
  LockOutlined,
} from '@mui/icons-material';

import { routes } from '../config/site';

interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

export default function LoginPage() {
  const [form, setForm] = useState<LoginForm>({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });

  const [message, setMessage] = useState<{
    type: 'error' | 'success' | 'info';
    text: string;
  } | null>(null);

  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const API_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const handleChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (name === 'email' || name === 'password') {
      setErrors((previous) => ({
        ...previous,
        [name]: '',
      }));
    }

    setMessage(null);
  };

  const validateForm = () => {
    const newErrors = {
      email: '',
      password: '',
    };

    const email = form.email.trim();

    if (!email) {
      newErrors.email = 'Email address is required';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!form.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);

    return !newErrors.email && !newErrors.password;
  };


  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setMessage(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
          rememberMe: form.rememberMe,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to sign in.');
      }

      // Load the authenticated user from the session cookie.
      await refreshUser();

      navigate('/dashboard', { replace: true });
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Unable to sign in. Please try again.',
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
              md: '0.95fr 1.05fr',
            },
            overflow: 'hidden',
            border: 1,
            borderColor: 'divider',
            borderRadius: 4,
            minHeight: { md: 620 },
            boxShadow: '0 20px 60px rgba(20,43,70,0.07)',
          }}
        >
          {/* Branding Section */}

          <Box
            sx={{
              bgcolor: 'secondary.main',
              background:
                (theme) =>
                  `linear-gradient(145deg, ${theme.palette.secondary.main}, ${theme.palette.primary.dark})`,
              color: '#FFFFFF',
              p: { xs: 3, sm: 5, md: 6 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden',
              minHeight: { xs: 250, md: 'auto' },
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

              <Typography variant="h3">
                Axis Hub
              </Typography>
            </Stack>

            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                my: { xs: 4, md: 0 },
                maxWidth: 400,
              }}
            >
              <Typography
                variant="h1"
                sx={{
                  fontSize: {
                    xs: '2.2rem',
                    md: '3.5rem',
                  },
                  lineHeight: 1.12,
                  mb: 2,
                }}
              >
                Everything connected.
                <br />
                One hub.
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: 'rgba(255,255,255,0.75)',
                  maxWidth: 350,
                }}
              >
                A smarter workspace to manage your
                people, teams and operations.
                Everything you need, all in one place.
              </Typography>

              <Stack spacing={2} sx={{ mt: 4 }}>
                {[
                  'One platform for your entire team',
                  'Organized access and management',
                  'Secure and centralized workspace',
                ].map((item) => (
                  <Stack
                    key={item}
                    sx={{
                      direction: "row",
                      alignItems: "center",
                      spacing: 1.5
                    }}

                  >
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: 'primary.light',
                      }}
                    />

                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255,255,255,0.85)',
                      }}
                    >
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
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

          {/* Login Form Section */}

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: { xs: 3, sm: 5, md: 7 },
              bgcolor: 'background.paper',
            }}
          >
            <Box sx={{ width: '100%', maxWidth: 400 }}>
              <Box sx={{ mb: 4 }}>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: 'action.hover',
                    color: 'primary.main',
                    borderRadius: 2,
                    mb: 3,
                  }}
                >
                  <LockOutlined />
                </Box>

                <Typography variant="h2" sx={{ mb: 1 }}>
                  Welcome back!
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Sign in to continue to your Axis Hub account.
                </Typography>
              </Box>

              {message && (
                <Alert severity={message.type} sx={{ mb: 3 }}>
                  {message.text}
                </Alert>
              )}

              <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
              >
                <Stack spacing={2.5}>
                  <Box>
                    <Typography

                      sx={{
                        mb: 1,
                        variant: "body2",
                        fontWeight: 600
                      }}
                    >
                      Email Address
                    </Typography>

                    <TextField
                      fullWidth
                      name="email"
                      type="email"
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={handleChange}
                      error={Boolean(errors.email)}
                      helperText={errors.email}
                      autoComplete="email"
                      autoFocus
                      disabled={isSubmitting}
                    />
                  </Box>

                  <Box>
                    <Typography
                      sx={{
                        mb: 1,
                        variant: "body2",
                        fontWeight: 600
                      }}
                    >
                      Password
                    </Typography>

                    <TextField
                      fullWidth
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={handleChange}
                      error={Boolean(errors.password)}
                      helperText={errors.password}
                      autoComplete="current-password"
                      disabled={isSubmitting}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                edge="end"
                                onClick={() => setShowPassword((previous) => !previous)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                              >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Box>

                  <Stack
                    sx={{
                      direction: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 1
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          name="rememberMe"
                          checked={form.rememberMe}
                          onChange={handleChange}
                          size="small"
                          disabled={isSubmitting}
                        />
                      }
                      label={
                        <Typography variant="body2">
                          Remember me
                        </Typography>
                      }
                    />

                    <Button
                      component={Link}
                      to="/forgot-password"
                      variant="text"
                      size="small"
                      sx={{ px: 0 }}
                    >
                      Forgot Password?
                    </Button>
                  </Stack>

                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    size="large"
                    disabled={isSubmitting}
                    endIcon={
                      !isSubmitting && <ArrowForward />
                    }
                  >
                    {isSubmitting ? (
                      <CircularProgress
                        size={23}
                        color="inherit"
                      />
                    ) : (
                      'Sign In'
                    )}
                  </Button>
                </Stack>
              </Box>

              <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Don't have an account?{' '}

                  <Box
                    component={Link}
                    to={routes.register}
                    sx={{
                      color: 'primary.main',
                      fontWeight: 600,
                      textDecoration: 'none',
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    Create account
                  </Box>
                </Typography>
              </Box>

              <Typography
                sx={{
                  mt: 5,
                  variant: "caption",
                  textAlign: "center",
                  color: "text.secondary",
                  display: "block"
                }}
              >
                © {new Date().getFullYear()} Axis Hub.
                All rights reserved.
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
