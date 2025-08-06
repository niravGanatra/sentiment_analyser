import React, { useEffect, useState, useMemo, useCallback } from 'react';
import api from '../api';
import InfoBox from '../components/InfoBox';
import SentimentTrendChart from '../components/SentimentTrendChart';
// import WorldMap from '../components/WorldMap';
import { Link as RouterLink } from 'react-router-dom';
import Link from '@mui/material/Link';
import GlobeLottie from '../components/GlobeLottie';

import WorldMap from '../components/WorldMap';    // your new react-simple-maps version
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  IconButton,
  Tooltip,
  Divider,
  useTheme,
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import RefreshIcon from '@mui/icons-material/Refresh';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';

export default function DashboardPage() {
  // theme toggle + persistence
  const storedMode = localStorage.getItem('dashboard-theme') || 'light';
  const [mode, setMode] = useState(storedMode);
  const toggleMode = () => {
    setMode((m) => {
      const next = m === 'light' ? 'dark' : 'light';
      localStorage.setItem('dashboard-theme', next);
      return next;
    });
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode, // 'light' or 'dark'
          primary: { main: '#377dff' },
          background: {
            default: mode === 'light' ? '#f5f7fa' : '#1e2430',
            paper: mode === 'light' ? '#fff' : '#1f2a44',
          },
          text: {
            primary: mode === 'light' ? '#1f2d3a' : '#f0f4fb',
            secondary: mode === 'light' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)',
          },
        },
        typography: {
          fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: (themeParam) => ({
              body: {
                backgroundColor: themeParam.palette.background.default,
                color: themeParam.palette.text.primary,
                transition: 'background .3s ease, color .3s ease',
              },
              // if you have raw headers outside MUI components:
              '.content-wrapper h1, .content-wrapper h2, .content-wrapper h3': {
                color: themeParam.palette.text.primary,
              },
            }),
          },
        },
      }),
    [mode]
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/dashboard/');
      setData(res.data || {});
    } catch (e) {
      console.error(e);
      setError('Failed to load dashboard');
      setData({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // safe defaults
  const sentiment_distribution = data?.sentiment_distribution || { positive: 0, neutral: 0, negative: 0 };
  const sentiment_trend =
    Array.isArray(data?.sentiment_trend) && data.sentiment_trend.length
      ? data.sentiment_trend
      : [
        { date: 'Aug 1', positive: 0.6, negative: 0.2, neutral: 0.2 },
        { date: 'Aug 2', positive: 0.5, negative: 0.3, neutral: 0.2 },
        { date: 'Aug 3', positive: 0.7, negative: 0.1, neutral: 0.2 },
      ];
  const location_distribution = data?.location_distribution || {};
  const trending_keywords = Array.isArray(data?.trending_keywords) ? data.trending_keywords : [];
  const recent_articles = Array.isArray(data?.recent_articles) ? data.recent_articles : [];
  const country_counts = data?.country_counts || { IN: 10, US: 5, GB: 3 };

  const positiveCount = sentiment_distribution.positive ?? 0;
  const neutralCount = sentiment_distribution.neutral ?? 0;
  const negativeCount = sentiment_distribution.negative ?? 0;

  const locationsCovered = Object.keys(location_distribution).length;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100%',
          background: theme.palette.background.default,
          py: 4,
          transition: 'background .3s ease',
        }}
      >
        <Box sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 2, md: 3 } }}>
          {/* Header */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ flex: '1 1 220px' }}>
              <Typography variant="h4" gutterBottom>
                Dashboard
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Overview of sentiment trends, geographic reach, and hot topics.
              </Typography>
            </Box>
            <Box sx={{ ml: 'auto', display: 'flex', gap: 1, alignItems: 'center' }}>
              <Tooltip title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
                <IconButton size="small" onClick={toggleMode}>
                  {mode === 'light' ? <Brightness4Icon /> : <Brightness7Icon />}
                </IconButton>
              </Tooltip>
              <Button
                size="small"
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchDashboard}
              >
                Refresh
              </Button>
            </Box>
          </Box>

          {error && (
            <Paper
              elevation={1}
              sx={{
                p: 2,
                mb: 3,
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                backgroundColor: '#ffecec',
                border: '1px solid #f5c2c7',
              }}
            >
              <Typography color="error" sx={{ flex: 1 }}>
                {error}
              </Typography>
              <Button variant="contained" size="small" onClick={fetchDashboard}>
                Retry
              </Button>
            </Paper>
          )}

          {/* Info boxes */}
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <InfoBox
                  icon="fas fa-thumbs-up"
                  title="Positive Articles"
                  value={positiveCount}
                  bgColor="#17a2b8" // or any color
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <InfoBox
                  icon="fas fa-meh"
                  title="Neutral Articles"
                  value={neutralCount}
                  bgColor="#ffc107"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <InfoBox
                  icon="fas fa-thumbs-down"
                  title="Negative Articles"
                  value={negativeCount}
                  bgColor="#dc3545"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <InfoBox
                  icon="fas fa-globe"
                  title="Locations Covered"
                  value={locationsCovered}
                  bgColor="#28a745"
                />
              </Grid>
            </Grid>
          </Box>

          {/* Trend + Map */}
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <Paper elevation={3} sx={{ mb: { xs: 2, lg: 0 } }}>
                <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0 }}>
                    Sentiment Trend
                  </Typography>
                </Box>
                <Box sx={{ p: 3, minHeight: 300 }}>
                  <SentimentTrendChart trendData={sentiment_trend} />
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} lg={4}>
              <Paper elevation={3}>
                <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Sentiment Research
                  </Typography>
                </Box>
                <Box sx={{ p: 3, minHeight: 300, display: 'flex', justifyContent: 'center' }}>
                  <GlobeLottie />
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Trending + Recent */}
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <Paper elevation={2}>
                <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0 }}>
                    Trending Keywords
                  </Typography>
                </Box>
                <Box sx={{ p: 3, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {trending_keywords.length ? (
                    trending_keywords.map((k, i) => (
                      <Link
                        key={i}
                        component={RouterLink}
                        to={`/news?q=${encodeURIComponent(k)}`}
                        underline="none"
                        sx={{
                          background: theme.palette.primary.light,
                          color: theme.palette.primary.contrastText,
                          px: 2,
                          py: 0.5,
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 600,
                          mr: 1,
                          mb: 1,
                          display: 'inline-block',
                          '&:hover': {
                            background: theme.palette.primary.main,
                          },
                        }}
                      >
                        {k}
                      </Link>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No keywords.
                    </Typography>
                  )}

                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper elevation={2}>
                <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0 }}>
                    Recent Articles
                  </Typography>
                </Box>
                <Box sx={{ p: 3 }}>
                  {recent_articles.length ? (
                    recent_articles.map((a, i) => (
                      <Link
                        key={i}
                        href={a.link}           // or a.url, whichever holds the real article URL
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{
                          display: 'block',
                          mb: 1,
                          color: theme.palette.text.primary,
                          '&:hover': {
                            color: theme.palette.primary.main,
                          },
                        }}
                      >
                        {a.title}
                      </Link>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No articles yet.
                    </Typography>
                  )}

                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* bottom spacing */}
          <Box sx={{ height: 60 }} />
        </Box>
      </Box>
    </ThemeProvider>
  );
}
