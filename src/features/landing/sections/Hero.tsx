import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { routes } from '../../../config/site';
import { layout, palette } from '../../../theme/tokens';
import { AccessConsole } from '../components/AccessConsole';

export function Hero() {
  return (
    <Box component="section" id="home" aria-labelledby="home-title"
      sx={{ scrollMarginTop: `${layout.navHeight}px`, background: `linear-gradient(180deg, #fff 0%, ${palette.mist} 45%, #EAEDFB 100%)`, pt: { xs: 6, md: 9 }, pb: { xs: 7, md: 10 } }}>
      <Container sx={{ maxWidth: `${layout.maxWidth}px !important` }}>
        <Box sx={{ display: 'grid', gap: { xs: 3, md: 8 }, gridTemplateColumns: { md: '1.25fr 1fr' }, alignItems: 'end', mb: { xs: 5, md: 7 } }}>
          <Typography id="home-title" variant="h1">The right access for every person on your team</Typography>
          <Box>
            <Typography variant="subtitle1" sx={{ color: 'text.secondary', maxWidth: 480 }}>
              AccessHub brings accounts, roles and permissions into one place, so people can reach what their job needs and nothing more.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, mt: 3 }}>
              <Button component={Link} to={routes.register} variant="contained" size="large">Get Started</Button>
              <Button component={Link} to={routes.login} variant="outlined" color="secondary" size="large" sx={{ bgcolor: '#fff', borderColor: 'divider' }}>
                Login
              </Button>
            </Stack>
          </Box>
        </Box>
        <AccessConsole />
      </Container>
    </Box>
  );
}
