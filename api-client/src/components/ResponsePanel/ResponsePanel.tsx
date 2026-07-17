import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Stack,
  Alert,
  Divider,
  Paper
} from '@mui/material';
import { ContentCopy, Download } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';

export const ResponsePanel: React.FC = () => {
  const response = useSelector((state: RootState) => state.request.currentResponse);

  const handleCopyToClipboard = () => {
    if (response?.body) {
      navigator.clipboard.writeText(JSON.stringify(response.body, null, 2));
    }
  };

  const handleDownloadResponse = () => {
    if (response?.body) {
      const dataStr = JSON.stringify(response.body, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `response-${new Date().getTime()}.json`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  const getStatusColor = (statusCode: number) => {
    if (statusCode < 300) return 'success';
    if (statusCode < 400) return 'info';
    if (statusCode < 500) return 'warning';
    return 'error';
  };

  if (!response) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: 'text.secondary',
          p: 2
        }}
      >
        <Typography>Send a request to see the response</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, height: '100%', overflow: 'auto' }}>
      <Card>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Status Bar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              label={`${response.statusCode} ${response.statusText}`}
              color={getStatusColor(response.statusCode) as any}
              variant="filled"
            />
            <Typography variant="body2" color="textSecondary">
              Response time: <strong>{response.responseTime}ms</strong>
            </Typography>
          </Box>

          <Divider />

          {/* Response Headers */}
          {response.headers && Object.keys(response.headers).length > 0 && (
            <>
              <Typography variant="subtitle2">Response Headers</Typography>
              <Paper sx={{ p: 1.5, bgcolor: 'grey.50' }}>
                <Box
                  component="pre"
                  sx={{
                    margin: 0,
                    fontSize: '0.75rem',
                    overflow: 'auto',
                    maxHeight: '150px'
                  }}
                >
                  {Object.entries(response.headers)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join('\n')}
                </Box>
              </Paper>
              <Divider />
            </>
          )}

          {/* Response Body */}
          <Typography variant="subtitle2">Response Body</Typography>
          <Paper sx={{ p: 1.5, bgcolor: 'grey.50' }}>
            <Box
              component="pre"
              sx={{
                margin: 0,
                fontSize: '0.8rem',
                overflow: 'auto',
                maxHeight: '400px',
                fontFamily: 'Courier New, monospace'
              }}
            >
              {typeof response.body === 'string'
                ? response.body
                : JSON.stringify(response.body, null, 2)}
            </Box>
          </Paper>

          <Divider />

          {/* Actions */}
          <Stack direction="row" spacing={1}>
            <Button
              startIcon={<ContentCopy />}
              onClick={handleCopyToClipboard}
              variant="outlined"
              size="small"
            >
              Copy
            </Button>
            <Button
              startIcon={<Download />}
              onClick={handleDownloadResponse}
              variant="outlined"
              size="small"
            >
              Download
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};
