import { AppBar, Box, Button, Container, Drawer, IconButton, Stack, Toolbar } from '@mui/material';
import CloseRounded from '@mui/icons-material/CloseRounded';
import MenuRounded from '@mui/icons-material/MenuRounded';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sectionIds, sectionLinks } from '../../config/navigation';
import { routes } from '../../config/site';
import { useActiveSection } from '../../hooks/useActiveSection';
import { layout, palette } from '../../theme/tokens';
import { Logo } from '../common/Logo';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const active = useActiveSection(sectionIds, pathname === routes.home);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = sectionLinks.map(({ id, label }) => (
    <Box key={id} component={Link} to={`/#${id}`} onClick={() => setOpen(false)}
      aria-current={active === id ? 'location' : undefined}
      sx={{
        py: 1, px: { lg: 1.5 }, textDecoration: 'none', fontWeight: 500, fontSize: '0.95rem',
        color: active === id ? palette.ink : palette.slate,
        borderBottom: '2px solid', borderColor: active === id ? palette.cobalt : 'transparent',
        transition: 'color .2s, border-color .2s', '&:hover': { color: palette.ink },
        width: 'fit-content',
      }}>
      {label}
    </Box>
  ));

  return (
    <AppBar position="sticky" elevation={0} color="inherit"
      sx={{ bgcolor: 'rgba(255,255,255,.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid', borderColor: scrolled ? 'divider' : 'transparent' }}>
      <Container sx={{ maxWidth: `${layout.maxWidth}px !important` }}>
        <Toolbar disableGutters sx={{ minHeight: `${layout.navHeight}px !important`, gap: 2 }}>
          <Logo />
          <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', lg: 'flex' }, gap: 0.5, mx: 'auto' }}>{links}</Box>
          <Stack direction="row" sx={{ gap: 1, ml: { xs: 'auto', lg: 0 } }}>
            <Button component={Link} to={routes.login} color="secondary">Login</Button>
            <Button component={Link} to={routes.register} variant="contained" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              Get Started
            </Button>
          </Stack>
          <IconButton aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} sx={{ display: { lg: 'none' } }}>
            <MenuRounded />
          </IconButton>
        </Toolbar>
      </Container>
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: 'min(320px, 85vw)', p: 3 } } }}>
        <IconButton aria-label="Close menu" onClick={() => setOpen(false)} sx={{ alignSelf: 'flex-end' }}><CloseRounded /></IconButton>
        <Stack component="nav" aria-label="Mobile" sx={{ gap: 1, my: 2 }}>{links}</Stack>
        <Button component={Link} to={routes.register} variant="contained" size="large">Get Started</Button>
      </Drawer>
    </AppBar>
  );
}
