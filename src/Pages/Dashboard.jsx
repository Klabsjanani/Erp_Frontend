import * as React from 'react';
import {
  Box,
  Typography,
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#00BCD4',
    },
    secondary: {
      main: '#FF9800',
    },
    background: {
      default: '#F5F5F5',
      paper: '#FFFFFF',
    },
  },
});

export default function POSScreen() {
  return (
    <ThemeProvider theme={lightTheme}>
      <CssBaseline />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          bgcolor: 'background.default',
          p: 3,
        }}
      >
        <Box
          sx={{
            textAlign: 'center',
            maxWidth: '600px',
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              color: 'primary.main',
              mb: 2,
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
            }}
          >
            Welcome to Dashboard
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              fontSize: { xs: '1rem', sm: '1.25rem' },
            }}
          >
            REGISTRAR OF COOPERATIVE SOCIETIES
          </Typography>
        </Box>
      </Box>
    </ThemeProvider>
  );
}