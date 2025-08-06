// src/components/InfoBox.jsx
import React from 'react';
import { Paper, Box, Typography } from '@mui/material';
import PropTypes from 'prop-types';

/**
 * Props:
 *  - icon: either a React node (e.g., <ThumbUpIcon />) or a string className for font-awesome ("fas fa-thumbs-up")
 *  - title: label text
 *  - value: main number/text
 *  - bgColor: optional background of the icon circle (defaults to semantic)
 *  - sx: extra styling
 */
export default function InfoBox({ icon, title, value, bgColor, sx = {} }) {
  const renderIcon = () => {
    if (typeof icon === 'string') {
      return <i className={icon} style={{ fontSize: 24, color: '#fff' }} aria-hidden="true" />;
    }
    return icon;
  };

  return (
    <Paper
      elevation={2}
      sx={{
        display: 'flex',
        gap: 2,
        p: 2,
        borderRadius: 2,
        backgroundColor: '#fff',
        minWidth: 180,
        alignItems: 'center',
        ...sx,
      }}
    >
      <Box
        sx={{
          width: 52,
          height: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 2,
          backgroundColor: bgColor || '#e0e7ff',
          flexShrink: 0,
        }}
      >
        {renderIcon()}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="overline"
          sx={{
            display: 'block',
            fontWeight: 700,
            letterSpacing: 1,
            textTransform: 'uppercase',
            color: '#000', // force black always
            fontSize: '0.65rem',
          }}
        >
          {title}
        </Typography>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            mt: 0.5,
            color: '#000', // force black always
            lineHeight: 1.1,
          }}
        >
          {value}
        </Typography>
      </Box>
    </Paper>
  );
}

InfoBox.propTypes = {
  icon: PropTypes.oneOfType([PropTypes.node, PropTypes.string]).isRequired,
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  bgColor: PropTypes.string,
  sx: PropTypes.object,
};
