import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { Link } from 'react-router-dom';
import { routes, site } from '../../../config/site';
import type { Billing, Plan } from '../../../data/plans';
import { fonts, palette, radius } from '../../../theme/tokens';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function PlanCard({ plan, billing }: { plan: Plan; billing: Billing }) {
  const action = plan.price
    ? { component: Link, to: `${routes.register}?plan=${plan.id}` }
    : { href: `mailto:${site.salesEmail}?subject=${encodeURIComponent(`${site.name} Enterprise enquiry`)}` };

  return (
    <Paper component="article" variant="outlined"
      sx={{ p: 4, borderRadius: `${radius.panel}px`, display: 'flex', flexDirection: 'column',
        borderColor: plan.featured ? palette.cobalt : 'divider', borderWidth: plan.featured ? 2 : 1,
        boxShadow: plan.featured ? '0 30px 60px -36px rgba(51,71,224,.55)' : 'none' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h3">{plan.name}</Typography>
        {plan.featured && <Box sx={{ bgcolor: palette.cobaltSoft, color: palette.cobaltDark, borderRadius: 5, px: 1.25, py: 0.25, fontSize: 13, fontWeight: 600 }}>Recommended</Box>}
      </Stack>
      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, minHeight: { md: 44 } }}>{plan.audience}</Typography>
      <Box sx={{ my: 3, minHeight: 76 }} aria-live="polite">
        <Typography component="p" sx={{ fontFamily: fonts.display, fontSize: '2.5rem', fontWeight: 700, lineHeight: 1.2 }}>
          {plan.price ? inr.format(plan.price[billing]) : 'Custom'}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {!plan.price ? 'Priced to your organisation' : plan.price[billing] === 0 ? 'Free to use' : billing === 'yearly' ? 'per month, billed yearly' : 'per month'}
        </Typography>
      </Box>
      <Button {...action} variant={plan.featured ? 'contained' : 'outlined'} color={plan.featured ? 'primary' : 'secondary'} size="large">
        {plan.cta}
      </Button>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, mb: 0, mt: 3 }}>
        {plan.includes.map((item) => (
          <Stack component="li" direction="row" key={item} sx={{ gap: 1.25, py: 0.6 }}>
            <CheckRounded sx={{ fontSize: 20, color: palette.granted, mt: '2px' }} />
            <Typography variant="body2">{item}</Typography>
          </Stack>
        ))}
      </Box>
    </Paper>
  );
}
