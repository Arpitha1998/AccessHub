import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { useHashScroll } from '../../hooks/useHashScroll';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function SiteLayout() {
  useHashScroll();
  return (
    <>
      <Box component="a" href="#main"
        onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}
        sx={{ position: 'fixed', left: 12, top: -80, zIndex: 2000, bgcolor: '#fff', p: 1.5, borderRadius: 1, '&:focus': { top: 12 } }}>
        Skip to content
      </Box>
      <Navbar />
      <Box component="main" id="main" tabIndex={-1} sx={{ outline: 'none' }}><Outlet /></Box>
      <Footer />
    </>
  );
}
