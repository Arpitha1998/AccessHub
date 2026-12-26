
import {
    Avatar,
    Box,
    Card,
    CardContent,
    Grid,
    Stack,
    Typography,
} from '@mui/material';

import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import PersonOutlineIcon from '@mui/icons-material/PeopleAltOutlined';

import { useAuth } from '../contex/AuthContex';

const roleDescriptions: Record<string, string> = {
    SUPER_ADMIN: 'Manage your workspace, users, and platform configuration.',
    ADMIN: 'Manage your users and access the available workspace features.',
    MANAGER: 'View your workspace and manage your assigned responsibilities.',
    USER: 'View your account information and available workspace features.',
};

export default function DashboardPage() {
    const { user } = useAuth();

    const displayName = user?.fullName || 'User';
    const role = user?.role || 'USER';

    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography sx={{
                    variant: "h4",
                    fontWeight: 800,
                }} gutterBottom>
                    Welcome, {displayName}
                </Typography>

                <Typography color="text.secondary">
                    {roleDescriptions[role] || 'Welcome to your AccessHub workspace.'}
                </Typography>
            </Box>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%', borderRadius: 3 }}>
                        <CardContent sx={{ p: 3 }}>
                            <Stack sx={{
                                direction: "row",
                                spacing: 2,
                                alignItems: "center"
                            }}  >
                                <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.dark', width: 48, height: 48 }}>
                                    <PersonOutlineIcon />
                                </Avatar>
                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Account Name
                                    </Typography>
                                    <Typography sx={{
                                        variant: "h6",
                                        fontWeight: 700
                                    }} >
                                        {displayName}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Typography sx={{ mt: 3 }} color="text.secondary" variant="body2">
                                Email
                            </Typography>
                            <Typography sx={{ fontWeight: 600 }}
                            >
                                {user?.email}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ height: '100%', borderRadius: 3 }}>
                        <CardContent sx={{ p: 3 }}>
                            <Stack sx={{
                                direction: "row",
                                spacing: 2,
                                alignItems: "center"
                            }} >
                                <Avatar sx={{ bgcolor: 'success.light', color: 'success.dark', width: 48, height: 48 }}>
                                    <SecurityOutlinedIcon />
                                </Avatar>
                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Account Role
                                    </Typography>
                                    <Typography sx={{
                                        variant: "h6",
                                        fontWeight: 700
                                    }}>
                                        {role?.replace(/_/g, ' ')}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Typography sx={{ mt: 3 }} color="text.secondary" variant="body2">
                                Authentication
                            </Typography>
                            <Typography sx={{
                                color: "success.main", fontWeight: 600
                            }}>
                                Authenticated
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12 }}>
                    <Card sx={{ borderRadius: 3 }}>
                        <CardContent sx={{ p: 3 }}>
                            <Stack sx={{
                                direction: "row",
                                spacing: 1.5,
                                alignItems: "center"
                            }}>
                                <DashboardOutlinedIcon color="primary" />
                                <Typography sx={{
                                    variant: "h6",
                                    fontWeight: 700
                                }}>
                                    Workspace Overview
                                </Typography>
                            </Stack>

                            <Typography color="text.secondary" sx={{ mt: 2 }}>
                                Your dashboard is connected to your authenticated account.
                                Workspace statistics and management features will be added
                                through secured backend APIs in the next implementation steps.
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}
