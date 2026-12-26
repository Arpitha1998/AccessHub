import { Box, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useState } from 'react';
import { Section } from '../../../components/common/Section';
import { plans, type Billing } from '../../../data/plans';
import { PlanCard } from '../components/PlanCard';

export function Plans() {
  const [billing, setBilling] = useState<Billing>('monthly');
  return (
    <Section id="plans" title="Plans that grow with your team" intro="Start free, and move up when you need managers, teams and more accounts.">
      <ToggleButtonGroup exclusive size="small" color="primary" value={billing} aria-label="Billing period" sx={{ mb: 3 }}
        onChange={(_, value: Billing | null) => value && setBilling(value)}>
        <ToggleButton value="monthly" sx={{ px: 2.5, textTransform: 'none' }}>Monthly</ToggleButton>
        <ToggleButton value="yearly" sx={{ px: 2.5, textTransform: 'none' }}>Yearly, save 20%</ToggleButton>
      </ToggleButtonGroup>
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        {plans.map((plan) => <PlanCard key={plan.id} plan={plan} billing={billing} />)}
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 3 }}>Indicative pricing in INR. Taxes not included.</Typography>
    </Section>
  );
}
