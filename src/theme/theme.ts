import { createTheme } from '@mui/material/styles';
import { fonts, palette, radius } from './tokens';

const display = { fontFamily: fonts.display, color: 'inherit' };

export const theme = createTheme({
  palette: {
    primary: { main: palette.cobalt, dark: palette.cobaltDark, light: palette.cobaltSoft },
    secondary: { main: palette.ink },
    success: { main: palette.granted, light: palette.grantedSoft },
    background: { default: palette.white, paper: palette.white },
    text: { primary: palette.ink, secondary: palette.slate },
    divider: palette.line,
  },
  shape: { borderRadius: radius.control },
  typography: {
    fontFamily: fonts.body,
    h1: { ...display, fontSize: 'clamp(2.5rem, 1.5rem + 3.9vw, 4.25rem)', fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.025em' },
    h2: { ...display, fontSize: 'clamp(1.9rem, 1.35rem + 2vw, 2.75rem)', fontWeight: 650, lineHeight: 1.12, letterSpacing: '-0.02em' },
    h3: { ...display, fontSize: '1.3rem', fontWeight: 650, lineHeight: 1.3, letterSpacing: '-0.01em' },
    subtitle1: { fontSize: '1.125rem', lineHeight: 1.65 },
    body1: { fontSize: '1rem', lineHeight: 1.65 },
    body2: { fontSize: '0.9rem', lineHeight: 1.55 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '0.95rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: 'smooth' },
        '::selection': { background: palette.periwinkle, color: palette.ink },
        ':focus-visible': { outline: `3px solid ${palette.cobalt}`, outlineOffset: 3 },
        '@media (prefers-reduced-motion: reduce)': {
          html: { scrollBehavior: 'auto' },
          '*, *::before, *::after': { transition: 'none !important', animation: 'none !important' },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 42, paddingInline: 18, whiteSpace: 'nowrap', '&.Mui-focusVisible': { outline: `3px solid ${palette.periwinkle}`, outlineOffset: 2 } },
        sizeLarge: { minHeight: 52, paddingInline: 26, fontSize: '1rem' },
      },
    },
    MuiOutlinedInput: { styleOverrides: { root: { background: palette.white } } },
  },
});
