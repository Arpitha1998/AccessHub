
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    Alert,
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Divider,
    IconButton,
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import PersonOutlineIcon from '@mui/icons-material/PeopleAltOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import { useAuth } from '../contex/AuthContex';

const API_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export default function AccountSettingsPage() {
    const { user, refreshUser, logout } = useAuth();
    const navigate = useNavigate();

    // Profile information
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');

    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [profileSuccess, setProfileSuccess] = useState('');

    // Password information
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    useEffect(() => {
        if (user) {
            const nameParts = user.fullName.trim().split(/\s+/);

            setFirstName(nameParts[0] || '');
            setLastName(nameParts.slice(1).join(' '));
            setPhone(user.phone || '');
        }
    }, [user]);

    // ==========================================
    // UPDATE PROFILE
    // ==========================================

    const handleProfileSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setProfileError('');
        setProfileSuccess('');

        const cleanFirstName = firstName.trim();
        const cleanLastName = lastName.trim();
        const cleanPhone = phone.trim();

        if (!cleanFirstName || !cleanLastName || !cleanPhone) {
            setProfileError('Please fill in all the required fields.');
            return;
        }

        const phoneRegex = /^\+?[0-9\s().-]{7,20}$/;

        if (!phoneRegex.test(cleanPhone)) {
            setProfileError('Please enter a valid phone number.');
            return;
        }

        try {
            setProfileLoading(true);

            const response = await fetch(`${API_URL}/api/auth/profile`, {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    firstName: cleanFirstName,
                    lastName: cleanLastName,
                    phone: cleanPhone,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to update profile.');
            }

            await refreshUser();

            setProfileSuccess(data.message || 'Profile updated successfully.');
        } catch (err) {
            setProfileError(
                err instanceof Error
                    ? err.message
                    : 'Something went wrong. Please try again.'
            );
        } finally {
            setProfileLoading(false);
        }
    };

    // ==========================================
    // CHANGE PASSWORD
    // ==========================================

    const handlePasswordSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setPasswordError('');
        setPasswordSuccess('');

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError('Please fill in all password fields.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError('New password and confirmation do not match.');
            return;
        }

        if (
            newPassword.length < 8 ||
            newPassword.length > 128 ||
            !/[a-z]/.test(newPassword) ||
            !/[A-Z]/.test(newPassword) ||
            !/\d/.test(newPassword) ||
            !/[^A-Za-z0-9]/.test(newPassword)
        ) {
            setPasswordError(
                'Password must be 8–128 characters and include uppercase, lowercase, a number, and a special character.'
            );
            return;
        }

        try {
            setPasswordLoading(true);

            const response = await fetch(
                `${API_URL}/api/auth/change-password`,
                {
                    method: 'PUT',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword,
                        confirmPassword,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to change password.');
            }

            setPasswordSuccess(
                data.message ||
                'Password changed successfully. Please sign in again.'
            );

            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            // The backend revokes all sessions and clears the cookie.
            await logout();

            navigate('/login', { replace: true });
        } catch (err) {
            setPasswordError(
                err instanceof Error
                    ? err.message
                    : 'Something went wrong. Please try again.'
            );
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <Box sx={{ maxWidth: 850, mx: 'auto' }}>
            <Box sx={{ mb: 4 }}>
                <Typography sx={{
                    variant: "h4", fontWeight: 800
                }} gutterBottom>
                    Account Settings
                </Typography>

                <Typography color="text.secondary">
                    Manage your personal information and account security.
                </Typography>
            </Box>

            {/* PERSONAL INFORMATION */}

            <Card sx={{ borderRadius: 3, mb: 3 }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
                    <Stack sx={{
                        direction: "row",
                        alignItems: "center",
                        spacing: 2,
                        sx: { mb: 3 }
                    }}

                    >
                        <Avatar
                            sx={{
                                width: 55,
                                height: 55,
                                bgcolor: 'primary.light',
                                color: 'primary.dark',
                            }}
                        >
                            <PersonOutlineIcon fontSize="large" />
                        </Avatar>

                        <Box>
                            <Typography sx={{ variant: "h6", fontWeight: 700 }}>
                                Personal Information
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                Update your name and contact information.
                            </Typography>
                        </Box>
                    </Stack>

                    <Divider sx={{ mb: 3 }} />

                    {profileError && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {profileError}
                        </Alert>
                    )}

                    {profileSuccess && (
                        <Alert severity="success" sx={{ mb: 3 }}>
                            {profileSuccess}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleProfileSubmit}>
                        <Stack spacing={3}>
                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: '1fr 1fr',
                                    },
                                    gap: 2,
                                }}
                            >
                                <TextField
                                    label="First Name"
                                    value={firstName}
                                    onChange={(event) => setFirstName(event.target.value)}
                                    required
                                    fullWidth
                                    slotProps={{
                                        htmlInput: { maxLength: 75 },
                                    }}
                                />

                                <TextField
                                    label="Last Name"
                                    value={lastName}
                                    onChange={(event) => setLastName(event.target.value)}
                                    required
                                    fullWidth
                                    slotProps={{
                                        htmlInput: { maxLength: 75 },
                                    }}
                                />
                            </Box>

                            <TextField
                                label="Phone Number"
                                value={phone}
                                onChange={(event) => setPhone(event.target.value)}
                                required
                                fullWidth
                                slotProps={{
                                    htmlInput: { maxLength: 20 },
                                }}
                                helperText="Enter your phone number with country code if applicable."
                            />

                            <TextField
                                label="Email Address"
                                value={user?.email || ''}
                                fullWidth
                                disabled
                                helperText="Email changes are not enabled in this profile form."
                            />

                            <Divider />

                            <Stack sx={{
                                direction: { xs: 'column', sm: 'row' },
                                justifyContent: "space-between",
                                alignItems: { xs: 'stretch', sm: 'center' },
                                spacing: 2
                            }}

                            >
                                <Typography variant="caption" color="text.secondary">
                                    Your changes will be saved to your account.
                                </Typography>

                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    startIcon={
                                        profileLoading ? (
                                            <CircularProgress size={18} color="inherit" />
                                        ) : (
                                            <SaveOutlinedIcon />
                                        )
                                    }
                                    disabled={profileLoading}
                                >
                                    {profileLoading ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </Stack>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>

            {/* CHANGE PASSWORD */}

            <Card sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
                    <Stack sx={{
                        direction: "row",
                        alignItems: "center",
                        spacing: 2,
                        sx: { mb: 3 }
                    }}

                    >
                        <Avatar
                            sx={{
                                width: 55,
                                height: 55,
                                bgcolor: 'primary.light',
                                color: 'primary.dark',
                            }}
                        >
                            <LockResetOutlinedIcon fontSize="large" />
                        </Avatar>

                        <Box>
                            <Typography sx={{ variant: "h6", fontWeight: 700 }}>
                                Change Password
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                Update your password to keep your account secure.
                            </Typography>
                        </Box>
                    </Stack>

                    <Divider sx={{ mb: 3 }} />

                    {passwordError && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {passwordError}
                        </Alert>
                    )}

                    {passwordSuccess && (
                        <Alert severity="success" sx={{ mb: 3 }}>
                            {passwordSuccess}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handlePasswordSubmit}>
                        <Stack spacing={3}>
                            <TextField
                                label="Current Password"
                                type={showCurrentPassword ? 'text' : 'password'}
                                value={currentPassword}
                                onChange={(event) => setCurrentPassword(event.target.value)}
                                required
                                fullWidth
                                autoComplete="current-password"
                                disabled={passwordLoading}
                                slotProps={{
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() =>
                                                        setShowCurrentPassword((value) => !value)
                                                    }
                                                    edge="end"
                                                    aria-label="Toggle current password visibility"
                                                >
                                                    {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />

                            <TextField
                                label="New Password"
                                type={showNewPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(event) => setNewPassword(event.target.value)}
                                required
                                fullWidth
                                autoComplete="new-password"
                                disabled={passwordLoading}
                                slotProps={{
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowNewPassword((value) => !value)}
                                                    edge="end"
                                                    aria-label="Toggle new password visibility"
                                                >
                                                    {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />

                            <TextField
                                label="Confirm New Password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(event) => setConfirmPassword(event.target.value)}
                                required
                                fullWidth
                                autoComplete="new-password"
                                disabled={passwordLoading}
                                slotProps={{
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() =>
                                                        setShowConfirmPassword((value) => !value)
                                                    }
                                                    edge="end"
                                                    aria-label="Toggle confirm password visibility"
                                                >
                                                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />

                            <Typography variant="caption" color="text.secondary">
                                Password must contain 8–128 characters, including uppercase,
                                lowercase, a number, and a special character.
                            </Typography>

                            <Divider />

                            <Stack
                                sx={{
                                    direction: { xs: 'column', sm: 'row' },
                                    justifyContent: "space-between",
                                    alignItems: { xs: 'stretch', sm: 'center' },
                                    spacing: 2
                                }}

                            >
                                <Typography variant="caption" color="text.secondary">
                                    You will need to sign in again after changing your password.
                                </Typography>

                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={passwordLoading}
                                    startIcon={
                                        passwordLoading ? (
                                            <CircularProgress size={18} color="inherit" />
                                        ) : (
                                            <LockResetOutlinedIcon />
                                        )
                                    }
                                >
                                    {passwordLoading ? 'Updating...' : 'Update Password'}
                                </Button>
                            </Stack>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}
