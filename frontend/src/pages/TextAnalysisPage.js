// src/pages/TextAnalysisPage.jsx
import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  LinearProgress,
  useTheme,
} from '@mui/material';
import api from '../api';

export default function TextAnalysisPage() {
  const theme = useTheme();

  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('Please enter some text.');
      setResult(null);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/analyze-text/', { text });
      console.log('AnalyzeText API response:', res.data);
      setResult(res.data || {});
    } catch (e) {
      console.error(e);
      setError('Failed to analyze text. Try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  // Safely extract
  const polarity = result?.sentiment_polarity ?? 0;
  const subjectivity = result?.sentiment_subjectivity ?? 0;
  // derive label ourselves so it always matches polarity
const label =
polarity > 0.05
  ? 'positive'
  : polarity < -0.05
  ? 'negative'
  : 'neutral';


  // Determine actual color from theme
 const barColor =
    label === 'positive'
      ? theme.palette.success.main
      : label === 'negative'
      ? theme.palette.error.main
      : theme.palette.warning.main;

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: { xs: 2, md: 3 } }}>
      {/* Header */}
      <Typography variant="h4" gutterBottom color="text.primary">
        Text Sentiment Analysis
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Paste any block of text and click Analyze to see its sentiment.
      </Typography>

      {/* Input */}
      <TextField
        label="Your text"
        multiline
        minRows={6}
        fullWidth
        variant="outlined"
        value={text}
        onChange={(e) => setText(e.target.value)}
        sx={{
          mb: 2,
          '& .MuiInputBase-root': {
            color: 'text.primary',
          },
          '& .MuiFormLabel-root': {
            color: 'text.primary',
          },
        }}
        error={!!error}
        helperText={error}
      />

      {/* Buttons */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button
          variant="contained"
          onClick={handleAnalyze}
          disabled={loading}
        >
          Analyze
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            setText('');
            setResult(null);
            setError('');
          }}
        >
          Clear
        </Button>
      </Box>

      {/* Loading */}
      {loading && (
        <LinearProgress
          sx={{ mb: 2, height: 4 }}
          color="primary"
        />
      )}

      {/* Results */}
      {result && !loading && (
        <Paper
          elevation={2}
          sx={{
            p: 3,
            borderRadius: 2,
            backgroundColor: 'background.paper',
            transition: 'background .3s ease',
          }}
        >
          <Typography variant="h6" gutterBottom color="text.primary">
            Result:{' '}
            <Box
              component="span"
              sx={{
                color: barColor,
                fontWeight: 700,
                textTransform: 'capitalize',
              }}
            >
              {label}
            </Box>
          </Typography>

          <Typography variant="body1" color="text.primary" sx={{ mb: 2 }}>
            Polarity: {polarity} &nbsp;|&nbsp; Subjectivity: {subjectivity}
          </Typography>

          <Box>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Polarity Strength
            </Typography>
            <LinearProgress
              variant="determinate"
              value={Math.min(100, Math.abs(polarity) * 100)}
              sx={{
                height: 10,
                borderRadius: 5,
                backgroundColor:
                  theme.palette.mode === 'light'
                    ? '#eee'
                    : theme.palette.grey[800],
                '& .MuiLinearProgress-bar': {
                  borderRadius: 5,
                  backgroundColor: barColor,
                },
              }}
            />
          </Box>
        </Paper>
      )}
    </Box>
  );
}
