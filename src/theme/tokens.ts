/** Single source of truth for the visual language. The MUI theme is built from these. */
export const palette = {
  ink: '#0F1836',
  inkRaised: '#1A2550',
  cobalt: '#3347E0',
  cobaltDark: '#2534B8',
  cobaltSoft: '#E7EAFD',
  periwinkle: '#A9B4FF',
  mist: '#F4F6FB',
  white: '#FFFFFF',
  slate: '#525D78',
  line: '#DFE3EF',
  granted: '#0E7C62',
  grantedSoft: '#E0F2EC',
} as const;

export const fonts = {
  display: '"Bricolage Grotesque Variable", "Segoe UI", sans-serif',
  body: '"Instrument Sans Variable", "Segoe UI", system-ui, sans-serif',
} as const;

export const radius = { control: 10, panel: 18, frame: 22 } as const;

export const layout = { maxWidth: 1200, navHeight: 72 } as const;
