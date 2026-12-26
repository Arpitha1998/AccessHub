import { Box, Link, Typography } from '@mui/material';
import { Section } from '../../../components/common/Section';
import { site } from '../../../config/site';
import { ContactForm } from '../components/ContactForm';

const channels = [
  { label: 'General questions', email: site.contactEmail },
  { label: 'Sales and Enterprise plans', email: site.salesEmail },
];

export function Contact() {
  return (
    <Section id="contact" title="Talk to us" intro="Ask about plans, setup, or whether AccessHub fits the way your team is organised.">
      <Box sx={{ display: 'grid', gap: { xs: 5, md: 10 }, gridTemplateColumns: { md: '1fr 1.6fr' } }}>
        <Box>
          {channels.map((c) => (
            <Box key={c.email} sx={{ mb: 3 }}>
              <Typography sx={{ fontWeight: 650 }}>{c.label}</Typography>
              <Link href={`mailto:${c.email}`} underline="hover" sx={{ overflowWrap: 'anywhere' }}>{c.email}</Link>
            </Box>
          ))}
        </Box>
        <ContactForm />
      </Box>
    </Section>
  );
}
