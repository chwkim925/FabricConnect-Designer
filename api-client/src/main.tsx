import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import App from './App.tsx'
import { store } from './store/store'
import './index.css'

// Extreme Networks Theme - Purple/Violet
const theme = createTheme({
  palette: {
    primary: {
      main: '#6B2E8E', // Extreme Networks Purple
      light: '#8B3DB5',
      dark: '#4A1F61',
      contrastText: '#fff',
    },
    secondary: {
      main: '#9C27B0',
      light: '#BA68C8',
      dark: '#6A1B9A',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>,
)
