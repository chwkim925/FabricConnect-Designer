import React from 'react';
import { Box } from '@mui/material';

interface ExtremeLogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'full' | 'icon';
}

export const ExtremeLogo: React.FC<ExtremeLogoProps> = ({ size = 'medium', variant = 'full' }) => {
  const sizeMap = {
    small: { height: 32 },
    medium: { height: 56 },
    large: { height: 80 }
  };

  const dims = sizeMap[size];

  // For icon variant, only show the E logo part (cropped left side)
  if (variant === 'icon') {
    return (
      <Box
        component="img"
        src="/extreme-networks-logo.png"
        alt="Extreme Networks"
        sx={{
          height: dims.height,
          width: 'auto',
          objectFit: 'contain',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'scale(1.05)'
          },
          // Crop to show only the E logo (roughly first 25% of width)
          clipPath: 'inset(0 75% 0 0)'
        }}
      />
    );
  }

  // Full variant shows complete logo with text
  return (
    <Box
      component="img"
      src="/extreme-networks-logo.png"
      alt="Extreme Networks"
      sx={{
        height: dims.height,
        width: 'auto',
        objectFit: 'contain',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'scale(1.05)'
        }
      }}
    />
  );
};
