import { Alert, Box, Button, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { site } from '../../../config/site';

/**
 * No backend yet, so this opens a pre-filled draft in the visitor's email app.
 * Replace the body of handleSubmit with an API call when one exists.
 */
export function ContactForm() {
  const [opened, setOpened] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `${site.name} enquiry from ${data.get('name')}`;
    const body = `${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`;
    window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
      <TextField name="name" label="Your name" autoComplete="name" required />
      <TextField name="email" type="email" label="Work email" autoComplete="email" required />
      <TextField name="message" label="How can we help?" multiline minRows={5} required sx={{ gridColumn: '1 / -1' }} />
      <Button type="submit" variant="contained" size="large" sx={{ justifySelf: 'start' }}>Write email</Button>
      {opened && (
        <Alert severity="info" sx={{ gridColumn: '1 / -1' }}>
          Your email app should open with a draft. Send it from there, or write to {site.contactEmail}.
        </Alert>
      )}
    </Box>
  );
}
