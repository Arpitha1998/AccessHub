import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { Section } from '../../../components/common/Section';
import { routes } from '../../../config/site';
import { steps } from '../../../data/steps';
import { fonts, palette } from '../../../theme/tokens';

export function HowItWorks() {
  return (
    <Section id="how-it-works" tone="mist" title="How it works" intro="Four steps take you from an empty workspace to a team with the right access.">
      <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' } }}>
        {steps.map((step, i) => (
          <Box component="li" key={step.title}
            sx={{ position: 'relative', pl: { xs: 8, md: 0 }, pr: { md: 3 }, pb: { xs: i === steps.length - 1 ? 0 : 4, md: 0 },
              // Connector to the next step: vertical on mobile, horizontal on desktop.
              '&:not(:last-of-type)::before': { content: '""', position: 'absolute', bgcolor: '#C5CBF0', left: { xs: 21, md: 44 }, top: { xs: 44, md: 21 }, width: { xs: 2, md: 'calc(100% - 44px)' }, height: { xs: 'calc(100% - 44px)', md: 2 } } }}>
            <Box aria-hidden sx={{ position: { xs: 'absolute', md: 'static' }, left: 0, top: 0, width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: '#fff', border: `2px solid ${palette.cobalt}`, color: palette.cobalt, fontFamily: fonts.display, fontWeight: 700, mb: { md: 3 } }}>
              {i + 1}
            </Box>
            <Typography variant="h3" sx={{ mb: 1 }}>{step.title}</Typography>
            <Typography sx={{ color: 'text.secondary', maxWidth: 360 }}>{step.text}</Typography>
          </Box>
        ))}
      </Box>
      <Button component={Link} to={routes.register} variant="contained" size="large" sx={{ mt: 6 }}>Set up your workspace</Button>
    </Section>
  );
}
