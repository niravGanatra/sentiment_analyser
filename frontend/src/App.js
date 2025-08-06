// src/App.js
import React, { useState, useMemo } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import NewsSentimentPage from './pages/NewsSentimentPage';
import TextAnalysisPage from './pages/TextAnalysisPage';

export default function App() {
  const stored = localStorage.getItem('app-theme') || 'light';
  const [mode, setMode] = useState(stored);

  const toggleMode = () => {
    setMode((m) => {
      const next = m === 'light' ? 'dark' : 'light';
      localStorage.setItem('app-theme', next);
      return next;
    });
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: '#377dff' },
          secondary: { main: '#9c4fff' },
          background: {
            default: mode === 'light' ? '#f5f7fa' : '#1e2430',
            paper: mode === 'light' ? '#fff' : '#1f2a44',
          },
          text: {
            primary: mode === 'light' ? '#1f2d3a' : '#f0f4fb',
            secondary: mode === 'light' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)',
          },
        },
        shape: { borderRadius: 10 },
        typography: {
          fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          h4: { fontWeight: 700 },
          h5: { fontWeight: 600 },
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              body: {
                transition: 'background .3s ease, color .3s ease',
              },
            },
          },
        },
      }),
    [mode]
  );

  const handleSearch = (keyword) => {
    // Navigate to news page with query param
    // For simplicity, use window.location or better: use a context/router in real code
    window.history.pushState(null, '', `/news?q=${encodeURIComponent(keyword)}`);
    // Could also use React Router navigation inside a wrapper component
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Navbar onSearch={handleSearch} onToggleTheme={toggleMode} mode={mode} />
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/news" element={<NewsSentimentPage />} />
          <Route path="/text" element={<TextAnalysisPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
