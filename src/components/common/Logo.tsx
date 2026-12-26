import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { site } from '../../config/site';
import { fonts, palette } from '../../theme/tokens';

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Box component={Link} to="/#home" aria-label={`${site.name} home`}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, textDecoration: 'none', color: inverted ? palette.white : palette.ink }}>
      <Box component="img" src={`${import.meta.env.BASE_URL}access-hub.png`} alt="" sx={{ width: 32, height: 32 }} />
      <Box component="span" sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.3rem', letterSpacing: '-0.02em' }}>
        {site.name}
      </Box>
    </Box>
  );
}
