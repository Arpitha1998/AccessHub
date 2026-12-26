import { Box, Typography } from '@mui/material';
import { Section } from '../../../components/common/Section';
import { palette } from '../../../theme/tokens';

const principles = [
  { title: 'Only what the job needs', text: 'New accounts start with the access of their role, not with everything switched on.' },
  { title: 'Authority you can read', text: 'Anyone should be able to tell who can manage whom without asking the person who set it up.' },
  { title: 'Calm to administer', text: 'Onboarding, role changes and offboarding should be routine tasks, not projects.' },
];

export function About() {
  return (
    <Section id="about" tone="mist" title="About us">
      <Box sx={{ display: 'grid', gap: { xs: 5, md: 10 }, gridTemplateColumns: { md: '1fr 1fr' } }}>
        <Box>
          <Typography variant="h3" component="p" sx={{ fontSize: { xs: '1.5rem', md: '1.85rem' }, fontWeight: 500, lineHeight: 1.35 }}>
            Access tends to pile up. Someone changes teams, keeps their old permissions, and soon nobody is sure who can do what.
          </Typography>
          <Typography variant="subtitle1" sx={{ color: 'text.secondary', mt: 3 }}>
            We are building AccessHub to make that question easy to answer, with a structure that small teams understand on day one and can keep using as they grow.
          </Typography>
        </Box>
        <Box>
          {principles.map((p) => (
            <Box key={p.title} sx={{ py: 3, borderTop: `1px solid ${palette.line}`, '&:first-of-type': { borderTop: 0, pt: 0 } }}>
              <Typography variant="h3" sx={{ mb: 0.75 }}>{p.title}</Typography>
              <Typography sx={{ color: 'text.secondary' }}>{p.text}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Section>
  );
}
