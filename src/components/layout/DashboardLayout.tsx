
import { useState } from 'react';
import {
    AppBar,
    Avatar,
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';

import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleAltOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contex/AuthContex';

const DRAWER_WIDTH = 260;

type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'USER';

const navigationItems = [
    {
        label: 'Dashboard',
        path: '/dashboard',
        icon: <DashboardOutlinedIcon />,
        roles: ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'USER'],
    },
    {
        label: 'Users',
        path: '/dashboard/users',
        icon: <PeopleOutlineIcon />,
        roles: ['SUPER_ADMIN', 'ADMIN'],
    },
    {
        label: 'Plans',
        path: '/dashboard/plans',
        icon: <PaymentsOutlinedIcon />,
        roles: ['SUPER_ADMIN', 'ADMIN'],
    },
    {
        label: 'Account Settings',
        path: '/dashboard/settings',
        icon: <SettingsOutlinedIcon />,
        roles: ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'USER'],
    },
];

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

    const [mobileOpen, setMobileOpen] = useState(false);

    const role = user?.role as UserRole | undefined;

    const visibleItems = navigationItems.filter((item) =>
        role ? item.roles.includes(role) : false
    );

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    const drawerContent = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ px: 3, py: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <HubOutlinedIcon color="primary" sx={{ fontSize: 34 }} />
                <Typography sx={{
                    variant: "h5",
                    fontWeight: 800,
                    color: "primary.main"
                }}>
                    AccessHub
                </Typography>
            </Box>

            <Divider />

            <Box sx={{ px: 2, py: 2 }}>
                <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ px: 1, fontWeight: 700 }}
                >
                    Workspace
                </Typography>

                <List sx={{ mt: 1 }}>
                    {visibleItems.map((item) => (
                        <ListItemButton
                            key={item.path}
                            component={NavLink}
                            to={item.path}
                            end={item.path === '/dashboard'}
                            onClick={() => setMobileOpen(false)}
                            sx={{
                                borderRadius: 2,
                                mb: 0.5,
                                color: 'text.secondary',
                                '&.active': {
                                    bgcolor: 'primary.main',
                                    color: '#fff',
                                    '& .MuiListItemIcon-root': {
                                        color: '#fff',
                                    },
                                },
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText
                                primary={item.label}
                                slotProps={{
                                    primary: {
                                        style: {
                                            fontWeight: 600, fontSize: 14
                                        }
                                    }
                                }}
                            />
                        </ListItemButton>
                    ))}
                </List>
            </Box>

            <Box sx={{ mt: 'auto' }}>
                <Divider />

                <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.dark' }}>
                        {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography noWrap sx={{
                            fontWeight: 700,
                            variant: "body2"
                        }}>
                            {user?.fullName}
                        </Typography>
                        <Typography color="text.secondary" variant="caption" noWrap>
                            {user?.role?.replace(/_/g, " ")}
                        </Typography>
                    </Box>
                </Box>

                <List sx={{ px: 2, pt: 0 }}>
                    <ListItemButton
                        onClick={handleLogout}
                        sx={{ borderRadius: 2, color: 'error.main' }}
                    >
                        <ListItemIcon sx={{ minWidth: 40, color: 'error.main' }}>
                            <LogoutOutlinedIcon />
                        </ListItemIcon>
                        <ListItemText
                            primary="Logout"
                            slotProps={{
                                primary: {
                                    style: {
                                        fontWeight: 600,
                                    },
                                },
                            }}
                        />
                    </ListItemButton>
                </List>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f6f8fb' }}>
            <AppBar
                position="fixed"
                elevation={0}
                color="inherit"
                sx={{
                    width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
                    ml: { md: `${DRAWER_WIDTH}px` },
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: '#fff',
                }}
            >
                <Toolbar>
                    {!isDesktop && (
                        <IconButton
                            edge="start"
                            onClick={() => setMobileOpen(true)}
                            sx={{ mr: 2 }}
                            aria-label="Open navigation"
                        >
                            <MenuIcon />
                        </IconButton>
                    )}

                    <Typography
                        sx={{
                            variant: "h6",
                            fontWeight: 700,
                            color: "text.primary"
                        }}>
                        AccessHub Workspace
                    </Typography>

                    <Box sx={{ flexGrow: 1 }} />

                    <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                        {user?.fullName}
                    </Typography>
                    <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main' }}>
                        {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>
                </Toolbar>
            </AppBar>

            <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={() => setMobileOpen(false)}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
                    }}
                >
                    {drawerContent}
                </Drawer>

                <Drawer
                    variant="permanent"
                    open
                    sx={{
                        display: { xs: 'none', md: 'block' },
                        '& .MuiDrawer-paper': {
                            width: DRAWER_WIDTH,
                            boxSizing: 'border-box',
                            borderRight: '1px solid',
                            borderColor: 'divider',
                        },
                    }}
                >
                    {drawerContent}
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    p: { xs: 2, sm: 3, md: 4 },
                    mt: '64px',
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
}
