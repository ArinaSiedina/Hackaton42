import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#a5ff4a', contrastText: '#062b22' },
    secondary: { main: '#f6bc89', contrastText: '#062b22' },
    background: { default: '#062c23', paper: '#0d3a2f' },
    text: { primary: '#f7f8ee', secondary: '#bfd2c5' },
    divider: 'rgba(204,236,215,.15)',
  },
  typography: {
    fontFamily: 'Inter, Arial, sans-serif',
    h1: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 800 },
    h2: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { minHeight: 48, paddingInline: 22, borderRadius: 12, fontSize: '1rem' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 24, backgroundImage: 'none' } } },
    MuiTextField: { defaultProps: { fullWidth: true, variant: 'outlined' } },
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: 'rgba(0,0,0,.1)', borderRadius: 12 } } },
  },
});
