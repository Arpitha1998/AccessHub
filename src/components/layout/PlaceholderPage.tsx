import { Box, Button, Container, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../config/site';
import { palette, radius } from '../../theme/tokens';

/** Shared frame for routes whose real screens are built in a later phase. */
export function PlaceholderPage({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <Box sx={{ bgcolor: palette.mist, py: { xs: 8, md: 12 }, minHeight: '60vh' }}>
      <Container maxWidth="sm">
        <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 }, borderRadius: `${radius.panel}px` }}>
          <Typography variant="h2" component="h1" sx={{ fontSize: '2rem' }}>{title}</Typography>
          <Typography sx={{ color: 'text.secondary', mt: 1.5 }}>{text}</Typography>
          {children}
          <Stack direction="row" sx={{ gap: 1.5, mt: 4, flexWrap: 'wrap' }}>
            <Button component={Link} to={routes.home} variant="contained">Back to home</Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
