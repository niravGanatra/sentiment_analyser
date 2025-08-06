import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Switch,
} from '@mui/material';
import { createTheme, ThemeProvider, styled } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import DownloadIcon from '@mui/icons-material/Download';

// import { debounce } from 'lodash';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RefreshIcon from '@mui/icons-material/Refresh';
import ViewCompactIcon from '@mui/icons-material/ViewCompact';
import ViewAgendaIcon from '@mui/icons-material/ViewAgenda';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import SentimentVerySatisfiedIcon from '@mui/icons-material/SentimentVerySatisfied';
import SentimentNeutralIcon from '@mui/icons-material/SentimentNeutral';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import api from '../api';

import { useLocation, useNavigate } from 'react-router-dom';



// Utility: highlight occurrences of query in text
function highlightText(text = '', query = '') {
  if (!query) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'ig');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark
        key={i}
        style={{
          backgroundColor: 'rgba(255,235,59,0.6)',
          padding: '0 2px',
          borderRadius: 2,
        }}
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

// sentiment helpers
function sentimentLabel(polarity) {
  if (polarity > 0.05)
    return {
      text: 'Positive',
      color: 'success',
      icon: <SentimentVerySatisfiedIcon fontSize="small" />,
    };
  if (polarity < -0.05)
    return {
      text: 'Negative',
      color: 'error',
      icon: <SentimentVeryDissatisfiedIcon fontSize="small" />,
    };
  return {
    text: 'Neutral',
    color: 'warning',
    icon: <SentimentNeutralIcon fontSize="small" />,
  };
}
const strength = (polarity) => Math.min(1, Math.abs(polarity));

const filterResults = (results, filter) => {
  if (!filter || filter === 'all') return results;
  return results.filter((r) => {
    const p = r.sentiment_polarity ?? 0;
    if (filter === 'positive') return p > 0.05;
    if (filter === 'negative') return p < -0.05;
    if (filter === 'neutral') return p >= -0.05 && p <= 0.05;
    return true;
  });
};

const PAGE_SIZE = 6;

// Animated card
const AnimatedCard = styled(Card)(({ theme }) => ({
  position: 'relative',
  borderRadius: 12,
  transition: 'transform .25s ease, box-shadow .25s ease, opacity .3s ease',
  opacity: 0,
  transform: 'translateY(8px)',
  '&.visible': {
    opacity: 1,
    transform: 'translateY(0)',
  },
  '&:hover': {
    boxShadow: theme.shadows[8],
    transform: 'translateY(-2px)',
  },
}));

const NewsSentimentPage = () => {

  // theme / dark mode
  const storedMode = localStorage.getItem('news-sentiment-theme') || 'light';
  const [mode, setMode] = useState(storedMode);
  const toggleMode = () => {
    setMode((m) => {
      const next = m === 'light' ? 'dark' : 'light';
      localStorage.setItem('news-sentiment-theme', next);
      return next;
    });
  };
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: '#377dff' },
          background: { default: mode === 'light' ? '#f5f7fa' : '#1e2430', paper: mode === 'light' ? '#fff' : '#1f2a44' },
        },
        typography: {
          fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
      }),
    [mode]
  );

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]); // raw
  const [displayed, setDisplayed] = useState([]); // filtered/paged
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filterTab, setFilterTab] = useState('all');
  const [sortKey, setSortKey] = useState('recency');
  const [page, setPage] = useState(1);
  const [compact, setCompact] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('recent-news-searches') || '[]');
    } catch {
      return [];
    }
  });
  const sentinel = useRef();

  // preserved handleSearch
  const rawSearch = useCallback(
    async (q) => {
      if (!q || !q.trim()) return;
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/news-sentiment/?q=${encodeURIComponent(q)}`);
        setResults(res.data || []);
        setPage(1);
        // store recent
        setRecentSearches((prev) => {
          const normalized = q.trim();
          const updated = [normalized, ...prev.filter((p) => p !== normalized)].slice(0, 8);
          localStorage.setItem('recent-news-searches', JSON.stringify(updated));
          return updated;
        });
      } catch (e) {
        console.error(e);
        setError('Failed to fetch news sentiment. Please retry.');
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // const debouncedSearch = useMemo(() => debounce(rawSearch, 400), [rawSearch]);

  // useEffect(() => {
  //   if (query.trim()) debouncedSearch(query);
  //   else {
  //     setResults([]);
  //     setPage(1);
  //   }
  //   return () => debouncedSearch.cancel();
  // }, [query, debouncedSearch]);

  // compute displayed
  useEffect(() => {
    let filtered = filterResults(results, filterTab);
    if (sortKey === 'strength') {
      filtered = filtered
        .slice()
        .sort((a, b) => Math.abs(b.sentiment_polarity ?? 0) - Math.abs(a.sentiment_polarity ?? 0));
    } else if (sortKey === 'recency') {
      filtered = filtered.slice().sort((a, b) => {
        const da = a.published_at ? new Date(a.published_at).getTime() : 0;
        const db = b.published_at ? new Date(b.published_at).getTime() : 0;
        return db - da;
      });
    }
    setDisplayed(filtered.slice(0, PAGE_SIZE * page));
  }, [results, filterTab, sortKey, page]);

  // infinite scroll observer
  useEffect(() => {
    if (!sentinel.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setPage((p) => p + 1);
          }
        });
      },
      { rootMargin: '200px' }
    );
    obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [sentinel]);

  const handleSearch = () => rawSearch(query);
  const handleRetry = () => {
    if (query.trim()) handleSearch();
  };
  const canLoadMore = useMemo(() => {
    const filtered = filterResults(results, filterTab);
    return PAGE_SIZE * page < filtered.length;
  }, [results, filterTab, page]);

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url).catch(() => { });
  };

  // filter recent suggestion click
  const selectRecent = (term) => {
    setQuery(term);
    rawSearch(term);
  };
  // helper to quote CSV cells
  const q = (str) =>
    `"${String(str || '').replace(/"/g, '""')}"`;

  const handleDownload = () => {
    if (!results.length) return;

    // 1) Build header row
    const header = ['Title', 'Published At', 'Sentiment', 'Polarity', 'Location', 'URL'];
    const rows = [header.map(q).join(',')];

    // 2) Add each result
    results.forEach((r) => {
      const label = r.sentiment_polarity > 0.05
        ? 'Positive'
        : r.sentiment_polarity < -0.05
          ? 'Negative'
          : 'Neutral';

      rows.push(
        [
          r.title,
          new Date(r.published_at).toLocaleString(),
          label,
          r.sentiment_polarity.toFixed(3),
          (r.sentiment_subjectivity ?? '').toFixed?.(3) || '',
          r.location || '',
          r.link || r.url || '',
        ]
          .map(q)
          .join(',')
      );
    });

    // 3) Build CSV blob & download
    const blob = new Blob([rows.join('\r\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `news_sentiment_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };


  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box
        sx={{
          py: 4,
          background: theme.palette.background.default,
          minHeight: '100%',
          transition: 'background .3s ease',
        }}
      >
        <Box sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 2, md: 3 } }}>
          {/* header row */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ flex: '1 1 280px' }}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 0 }}>
                News Sentiment Search
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Search keywords and see the aggregate sentiment with context-aware results.
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, ml: 'auto', alignItems: 'center' }}>
              <Tooltip title="Compact / Expanded view">
                <IconButton size="small" onClick={() => setCompact((c) => !c)}>
                  {compact ? <ViewAgendaIcon /> : <ViewCompactIcon />}
                </IconButton>
              </Tooltip>
              <Tooltip title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
                <IconButton size="small" onClick={toggleMode}>
                  {mode === 'light' ? <Brightness4Icon /> : <Brightness7Icon />}
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* search + filters */}
          <Box
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            sx={{
              display: 'flex',
              gap: 2,
              flexWrap: 'wrap',
              mb: 3,
              alignItems: 'center',
              position: 'relative',
            }}
          >
            <TextField
              aria-label="Search keyword"
              placeholder="Enter keyword..."
              label="Keyword"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              variant="outlined"
              sx={{ flex: 1, minWidth: 220 }}
              disabled={loading}
              inputProps={{ 'aria-autocomplete': 'list' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearch();
                }
              }}
            />

            <Button
              variant="contained"
              color="primary"
              onClick={handleSearch}
              disabled={!query.trim() || loading}
              sx={{ px: 4, whiteSpace: 'nowrap' }}
            >
              {loading ? 'Searching…' : 'Search'}
            </Button>
            <Button variant="outlined" onClick={() => setQuery('')} disabled={loading}>
              Clear
            </Button>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', ml: 'auto', alignItems: 'center' }}>
              <Tabs
                value={filterTab}
                onChange={(_, v) => {
                  setFilterTab(v);
                  setPage(1);
                }}
                size="small"
                aria-label="Filter sentiment"
                sx={{ minWidth: 240 }}
              >
                <Tab label="All" value="all" />
                <Tab
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <SentimentVerySatisfiedIcon fontSize="small" /> Positive
                    </Box>
                  }
                  value="positive"
                />
                <Tab
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <SentimentNeutralIcon fontSize="small" /> Neutral
                    </Box>
                  }
                  value="neutral"
                />
                <Tab
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <SentimentVeryDissatisfiedIcon fontSize="small" /> Negative
                    </Box>
                  }
                  value="negative"
                />
              </Tabs>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" variant={sortKey === 'recency' ? 'contained' : 'outlined'} onClick={() => setSortKey('recency')}>
                  Newest
                </Button>
                <Button size="small" variant={sortKey === 'strength' ? 'contained' : 'outlined'} onClick={() => setSortKey('strength')}>
                  Strength
                </Button>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleDownload}
                    disabled={results.length === 0}
                    startIcon={<DownloadIcon />}
                  >
                    Download Report
                  </Button>
                </Box>

              </Box>
            </Box>

            {/* recent suggestions dropdown */}
            {recentSearches.length > 0 && query.trim() && (
              <Paper
                elevation={3}
                sx={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 'auto',
                  mt: 1,
                  zIndex: 10,
                  width: '100%',
                  maxWidth: 480,
                  borderRadius: 2,
                  overflow: 'hidden',
                }}
              >
                {/* <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  {recentSearches
                    .filter((r) => r.toLowerCase().includes(query.toLowerCase()))
                    .slice(0, 5)
                    .map((r, i) => (
                      <Box
                        key={i}
                        sx={{
                          px: 2,
                          py: 1,
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          '&:hover': { background: theme.palette.action.hover || '#f0f0f0' },
                        }}
                        onClick={() => selectRecent(r)}
                      >
                        <Typography variant="body2">{r}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          recent
                        </Typography>
                      </Box>
                    ))}
                </Box> */}
              </Paper>
            )}
          </Box>

          {/* distribution summary
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2}>
              {['positive', 'neutral', 'negative'].map((key) => {
                const count = displayed.reduce((acc, r) => {
                  const p = r.sentiment_polarity ?? 0;
                  if (
                    (key === 'positive' && p > 0.05) ||
                    (key === 'negative' && p < -0.05) ||
                    (key === 'neutral' && p >= -0.05 && p <= 0.05)
                  ) {
                    return acc + 1;
                  }
                  return acc;
                }, 0);
                const total = displayed.length || 1;
                const percent = ((count / total) * 100).toFixed(1);
                const color = key === 'positive' ? 'success' : key === 'negative' ? 'error' : 'warning';
                return (
                  <Grid item xs={12} md={4} key={key}>
                    <Paper
                      elevation={3}
                      sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        borderRadius: 2,
                        position: 'relative',
                      }}
                    >
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle2" color="textSecondary" sx={{ textTransform: 'uppercase' }}>
                          {key}
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.5 }}>
                          {count} ({percent}%)
                        </Typography>
                      </Box>
                      <Box sx={{ width: 140 }}>
                        <LinearProgress
                          variant="determinate"
                          value={parseFloat(percent)}
                          sx={{ height: 10, borderRadius: 3 }}
                          color={color}
                        />
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box> */}
          {/* distribution summary */}
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2}>
              {['positive', 'neutral', 'negative'].map((key) => {
                // count over *all* results, not only the paged slice
                const count = results.reduce((acc, r) => {
                  const p = r.sentiment_polarity ?? 0;
                  if (
                    (key === 'positive' && p > 0.05) ||
                    (key === 'negative' && p < -0.05) ||
                    (key === 'neutral' && p >= -0.05 && p <= 0.05)
                  ) {
                    return acc + 1;
                  }
                  return acc;
                }, 0);

                // total articles is results.length
                const total = results.length || 1;
                const percent = ((count / total) * 100).toFixed(1);

                // pick color
                const color = key === 'positive'
                  ? 'success'
                  : key === 'negative'
                    ? 'error'
                    : 'warning';

                return (
                  <Grid item xs={12} md={4} key={key}>
                    <Paper
                      elevation={3}
                      sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        borderRadius: 2,
                      }}
                    >
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography
                          variant="subtitle2"
                          color="text.secondary"
                          sx={{ textTransform: 'uppercase' }}
                        >
                          {key}
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 700, mt: 0.5 }}
                        >
                          {count} ({percent}%)
                        </Typography>
                      </Box>
                      <Box sx={{ width: 140 }}>
                        <LinearProgress
                          variant="determinate"
                          value={parseFloat(percent)}
                          sx={{ height: 10, borderRadius: 3 }}
                          color={color}
                        />
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box>

          {/* error */}
          {error && (
            <Box mb={2}>
              <Paper
                elevation={1}
                sx={{
                  p: 2,
                  backgroundColor: '#fff5f5',
                  border: '1px solid #ffe3e3',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  borderRadius: 2,
                }}
              >
                <Typography color="error" sx={{ flex: 1, fontWeight: 600 }}>
                  {error}
                </Typography>
                <Button variant="outlined" size="small" onClick={handleRetry} startIcon={<RefreshIcon />}>
                  Retry
                </Button>
              </Paper>
            </Box>
          )}

          {/* loading skeletons */}
          {loading && (
            <Grid container spacing={3} sx={{ mt: 1 }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Grid item xs={12} md={6} key={i}>
                  <Card
                    variant="outlined"
                    sx={{
                      minHeight: 200,
                      borderRadius: 2,
                      overflow: 'hidden',
                      position: 'relative',
                      '&:hover': { boxShadow: 8 },
                      transition: 'all .2s ease',
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ height: 16, background: '#e0e0e0', borderRadius: 1, mb: 1, width: '60%' }} />
                          <Box sx={{ height: 12, background: '#e0e0e0', borderRadius: 1, mb: 1, width: '85%' }} />
                          <Box sx={{ height: 10, background: '#e0e0e0', borderRadius: 1, width: '100%' }} />
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                        <Chip label="Loading" size="small" />
                        <Box sx={{ width: 100 }}>
                          <LinearProgress variant="indeterminate" />
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {!loading && displayed.length === 0 && query.trim() && !error && (
            <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
              No matching results for "<strong>{query}</strong>".
            </Typography>
          )}

          {/* results */}
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {!loading &&
              displayed.map((item, index) => {
                const sentiment = sentimentLabel(item.sentiment_polarity ?? 0);
                const barStrength = strength(item.sentiment_polarity ?? 0);
                const articleUrl = item.link || item.url || '#';
                const domain = (() => {
                  try {
                    const u = new URL(articleUrl);
                    return u.hostname;
                  } catch {
                    return '';
                  }
                })();
                const faviconUrl = domain ? `https://www.google.com/s2/favicons?domain=${domain}` : '';
                return (
                  <Grid item xs={12} md={compact ? 12 : 6} key={index}>
                    <AnimatedCard
                      className="result-card"
                      variant="outlined"
                      sx={{ px: 0, py: 0 }}
                      data-visible // will be toggled via effect below
                      ref={(el) => {
                        if (el) {
                          // small timeout so CSS transition applies
                          requestAnimationFrame(() => el.classList.add('visible'));
                        }
                      }}
                    >
                      <CardHeader
                        title={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            {faviconUrl && (
                              <img
                                src={faviconUrl}
                                alt="favicon"
                                style={{ width: 18, height: 18, borderRadius: 4 }}
                              />
                            )}
                            <Typography
                              variant="h6"
                              component="span"
                              sx={{ flex: 1, fontWeight: 700, mr: 1, lineHeight: 1.1 }}
                            >
                              {highlightText(item.title || item.headline || 'Untitled', query)}
                            </Typography>
                            <Box>
                              <Tooltip title="Open in new tab">
                                <IconButton size="small" aria-label="open" onClick={() => window.open(articleUrl, '_blank')}>
                                  <OpenInNewIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Copy link">
                                <IconButton size="small" aria-label="copy" onClick={() => handleCopy(articleUrl)}>
                                  <ContentCopyIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Box>
                        }
                        subheader={
                          item.published_at
                            ? new Date(item.published_at).toLocaleString(undefined, {
                              hour12: true,
                              month: 'short',
                              day: 'numeric',
                            })
                            : ''
                        }
                        sx={{ pb: 0, pr: 1 }}
                      />
                      <CardContent sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: compact ? 1 : 1.5 }}>
                        {!compact && (
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {highlightText(item.description || item.snippet || '', query)}
                          </Typography>
                        )}
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 1.5,
                            alignItems: 'center',
                          }}
                        >
                          <Box display="flex" gap={1} flexWrap="wrap" alignItems="center">
                            <Chip
                              label={sentiment.text}
                              color={sentiment.color}
                              size="small"
                              icon={sentiment.icon}
                              sx={{ fontWeight: 600 }}
                            />
                            {item.location && item.location !== 'Unknown' && (
                              <Chip label={item.location} variant="outlined" size="small" />
                            )}
                          </Box>
                          <Box sx={{ minWidth: 140, textAlign: 'right' }}>
                            <Typography variant="caption" display="block" sx={{ mb: 0.5 }}>
                              Strength
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={Math.round(barStrength * 100)}
                              sx={{ height: 8, borderRadius: 2 }}
                              color={sentiment.color === 'warning' ? 'info' : sentiment.color}
                            />
                          </Box>
                        </Box>
                        {!compact && item.source && (
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                            Source: {item.source}
                          </Typography>
                        )}
                      </CardContent>
                    </AnimatedCard>
                  </Grid>
                );
              })}
          </Grid>

          {/* sentinel for infinite scroll */}
          <div ref={sentinel} />

          {/* load more fallback button */}
          {!loading && canLoadMore && (
            <Box display="flex" justifyContent="center" mt={4}>
              <Button variant="outlined" onClick={() => setPage((p) => p + 1)} sx={{ px: 4 }}>
                Load more
              </Button>
            </Box>
          )}

        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default NewsSentimentPage;
