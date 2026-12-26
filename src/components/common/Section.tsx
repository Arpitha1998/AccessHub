import { Box, Container, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { layout } from '../../theme/tokens';

type Tone = 'white' | 'mist' | 'ink';

interface SectionProps {
  id: string;
  title: string;
  intro?: string;
  tone?: Tone;
  children: ReactNode;
}

const tones: Record<Tone, { bgcolor: string; color: string; muted: string }> = {
  white: { bgcolor: 'background.default', color: 'text.primary', muted: 'text.secondary' },
  mist: { bgcolor: '#F4F6FB', color: 'text.primary', muted: 'text.secondary' },
  ink: { bgcolor: 'secondary.main', color: '#fff', muted: '#C3CAE6' },
};

export function Section({ id, title, intro, tone = 'white', children }: SectionProps) {
  const { muted, ...colors } = tones[tone];
  return (
    <Box component="section" id={id} aria-labelledby={`${id}-title`}
      sx={{ ...colors, py: { xs: 9, md: 14 }, scrollMarginTop: `${layout.navHeight}px` }}>
      <Container sx={{ maxWidth: `${layout.maxWidth}px !important` }}>
        <Box sx={{ maxWidth: 640, mb: { xs: 5, md: 7 } }}>
          <Typography id={`${id}-title`} variant="h2">{title}</Typography>
          {intro && <Typography variant="subtitle1" sx={{ mt: 2, color: muted }}>{intro}</Typography>}
        </Box>
        {children}
      </Container>
    </Box>
  );
}
