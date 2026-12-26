import { Box, Container, Divider, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { sectionLinks } from '../../config/navigation';
import { routes, site } from '../../config/site';
import { layout, palette } from '../../theme/tokens';
import { Logo } from '../common/Logo';

const columns = [
  { title: 'Product', links: sectionLinks.slice(1, 4).map((l) => ({ label: l.label, to: `/#${l.id}` })) },
  { title: 'Company', links: sectionLinks.slice(4).map((l) => ({ label: l.label, to: `/#${l.id}` })) },
  { title: 'Account', links: [{ label: 'Login', to: routes.login }, { label: 'Get Started', to: routes.register }] },
];

export function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: palette.ink, color: '#C3CAE6', pt: 9, pb: 4 }}>
      <Container sx={{ maxWidth: `${layout.maxWidth}px !important` }}>
        <Box sx={{ display: 'grid', gap: 5, gridTemplateColumns: { xs: '1fr 1fr', md: '2fr 1fr 1fr 1fr' } }}>
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
            <Logo inverted />
            <Typography variant="body2" sx={{ mt: 2, maxWidth: 300 }}>{site.tagline}.</Typography>
          </Box>
          {columns.map((col) => (
            <Box key={col.title} component="nav" aria-label={col.title}>
              <Typography sx={{ color: '#fff', fontWeight: 600, mb: 1.5 }}>{col.title}</Typography>
              {col.links.map((l) => (
                <Box key={l.label} component={Link} to={l.to}
                  sx={{ display: 'block', py: 0.6, color: 'inherit', textDecoration: 'none', fontSize: '0.9rem', '&:hover': { color: '#fff' } }}>
                  {l.label}
                </Box>
              ))}
            </Box>
          ))}
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,.14)', mt: 6, mb: 3 }} />
        <Typography variant="body2">© {new Date().getFullYear()} {site.name}. All rights reserved.</Typography>
      </Container>
    </Box>
  );
}
