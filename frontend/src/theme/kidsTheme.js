import { createTheme } from '@mui/material/styles';

export const KIDS_COLORS = {
  bg: '#FFFDF6',
  surface: '#FFFFFF',
  surfaceSoft: '#F8FAFC',
  ink: '#1E293B',
  muted: '#64748B',
  border: '#E2E8F0',
  sky: '#0EA5E9',
  skyDark: '#0284C7',
  skySoft: '#E0F2FE',
  sunny: '#F59E0B',
  sunnySoft: '#FEF3C7',
  coral: '#FF6B6B',
  coralSoft: '#FFE4E6',
  mint: '#10B981',
  mintSoft: '#D1FAE5',
  indigo: '#4F46E5',
  indigoSoft: '#EEF2FF',
};

const kidsTheme = createTheme({
  palette: {
    primary: {
      main: '#0EA5E9',
      dark: '#0284C7',
      light: '#E0F2FE',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#F59E0B',
      dark: '#D97706',
      light: '#FEF3C7',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#10B981',
      light: '#D1FAE5',
    },
    error: {
      main: '#FF6B6B',
      light: '#FFE4E6',
    },
    background: {
      default: '#FFFDF6',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1E293B',
      secondary: '#64748B',
    },
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: "'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: { fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 700 },
    h2: { fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 700 },
    h3: { fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 600 },
    h4: { fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 600 },
    h5: { fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 600 },
    h6: { fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 600 },
    button: {
      fontFamily: "'Nunito', sans-serif",
      fontWeight: 800,
      textTransform: 'none',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          fontWeight: 800,
          textTransform: 'none',
          padding: '10px 20px',
          boxShadow: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 20,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: '#FFFFFF',
          '& fieldset': {
            borderColor: '#CBD5E1',
            borderWidth: '1.5px',
          },
          '&:hover fieldset': {
            borderColor: '#0EA5E9',
          },
          '&.Mui-focused fieldset': {
            borderColor: '#0EA5E9',
            borderWidth: '2px',
          },
        },
      },
    },
  },
});

export default kidsTheme;
