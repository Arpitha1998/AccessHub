import { Box } from '@mui/material';
import { Section } from '../../../components/common/Section';
import { features } from '../../../data/features';
import { FeatureCard } from '../components/FeatureCard';

export function Features() {
  return (
    <Section id="features" title="Everything access needs, in one system"
      intro="From the first invitation to the day someone leaves, each account has a clear role and a clear state.">
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: 2.5 }}>
        {features.map((f) => <FeatureCard key={f.id} {...f} />)}
      </Box>
    </Section>
  );
}
