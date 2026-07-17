import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Container,
  Box,
  Card,
  Typography,
  Button,
  Stack,
  Alert,
  CircularProgress,
  Paper
} from '@mui/material';
import { ExtremeLogo } from '../components/Common/ExtremeLogo';
import { AppDispatch } from '../store/store';
import { loginSuccess } from '../store/authSlice';

export const TokenConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get token from localStorage
    const storedToken = localStorage.getItem('controllerToken');
    if (!storedToken) {
      setError('Token not found. Please log in again.');
      navigate('/login', { replace: true });
      return;
    }
    setToken(storedToken);
  }, [navigate]);

  const handleContinue = async () => {
    setIsLoading(true);
    try {
      // Get token and expiration info from localStorage
      const controllerToken = localStorage.getItem('controllerToken');
      const expiresIn = localStorage.getItem('controllerTokenExpiresIn');
      const controllerIp = localStorage.getItem('controllerIp');

      if (!controllerToken || !expiresIn) {
        throw new Error('Token information not found');
      }

      // Calculate expiration time
      const tokenExpiresAt = Date.now() + parseInt(expiresIn) * 1000;

      // Create user object
      const user = {
        username: 'xiiqc-user',
        email: 'xiiqc-user@extremenetworks.com'
      };

      // Create tokens object
      const tokens = {
        accessToken: controllerToken,
        refreshToken: '',
        expiresIn: parseInt(expiresIn)
      };

      // Update Redux with authentication info
      dispatch(loginSuccess({
        user,
        tokens,
        expiresAt: tokenExpiresAt
      }));

      console.log('✅ Redux authentication state updated for ExtremeIQ-Controller');

      // Navigate to dashboard
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to proceed');
      setIsLoading(false);
    }
  };

  const handleGoBack = () => {
    // Clear token on going back
    localStorage.removeItem('controllerToken');
    localStorage.removeItem('controllerTokenExpiresIn');
    localStorage.removeItem('controllerTokenTimestamp');
    navigate('/login', { replace: true });
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh'
        }}
      >
        <Card sx={{ width: '100%', p: 4 }}>
          {/* Extreme Networks Logo */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
            <ExtremeLogo size="large" variant="full" />
          </Box>

          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            align="center"
            sx={{ color: '#6B2E8E', fontWeight: 'bold', mb: 4 }}
          >
            Token 발급 완료
          </Typography>

          {error ? (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          ) : (
            <>
              <Alert severity="success" sx={{ mb: 3 }}>
                Token을 발급하였습니다.
              </Alert>

              <Paper
                elevation={2}
                sx={{
                  p: 3,
                  mb: 4,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 1,
                  wordBreak: 'break-all'
                }}
              >
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 'bold', color: '#333' }}>
                  Token 정보:
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: 'monospace',
                    fontSize: '0.85rem',
                    color: '#666',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word'
                  }}
                >
                  {token ? token.substring(0, 100) + '...' : 'Token loading...'}
                </Typography>
              </Paper>

              <Stack spacing={2}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleContinue}
                  disabled={isLoading || !token}
                  sx={{
                    py: 2,
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    backgroundColor: '#6B2E8E',
                    '&:hover': {
                      backgroundColor: '#5a2577'
                    }
                  }}
                >
                  {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Token을 이용하여 계속하기'}
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  onClick={handleGoBack}
                  disabled={isLoading}
                  sx={{
                    py: 2,
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    borderColor: '#6B2E8E',
                    color: '#6B2E8E',
                    '&:hover': {
                      borderColor: '#5a2577',
                      color: '#5a2577',
                      backgroundColor: 'rgba(107, 46, 142, 0.05)'
                    }
                  }}
                >
                  되돌아가기
                </Button>
              </Stack>
            </>
          )}
        </Card>
      </Box>
    </Container>
  );
};
