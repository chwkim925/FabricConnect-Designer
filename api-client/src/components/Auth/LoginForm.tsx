import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  TextField,
  Button,
  Card,
  Typography,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { setLoading, loginSuccess, loginFailure } from '../../store/authSlice';
import { authService } from '../../services/authService';
import { ExtremeLogo } from '../Common/ExtremeLogo';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`auth-tabpanel-${index}`}
      aria-labelledby={`auth-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export const LoginForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [platform, setPlatform] = useState<'ExtremePlatformONE' | 'ExtremeIQ-Controller'>('ExtremePlatformONE');
  const [ipAddress, setIpAddress] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Clean up localStorage when LoginForm mounts (user is logging in fresh)
  React.useEffect(() => {
    console.log('🔐 LoginForm mounted - clearing previous session data');

    // Clear authentication tokens
    localStorage.removeItem('controllerToken');
    localStorage.removeItem('controllerTokenExpiresIn');
    localStorage.removeItem('controllerTokenTimestamp');
    localStorage.removeItem('platform');
    localStorage.removeItem('controllerIp');

    // Clear conversation history and sessions (start fresh)
    localStorage.removeItem('persist:conversation');
    localStorage.removeItem('conversation');

    console.log('  ✓ Authentication tokens cleared');
    console.log('  ✓ Conversation history cleared');
    console.log('  ✓ New login will start with clean state');
  }, []);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setError(null);
  };

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both username and password');
      return;
    }
    if (platform === 'ExtremeIQ-Controller' && !ipAddress) {
      setError('Please enter the controller IP address');
      return;
    }

    setIsLoading(true);
    dispatch(setLoading(true));

    try {
      // For ExtremeIQ-Controller, handle Token-based authentication
      if (platform === 'ExtremeIQ-Controller') {
        // Store controller info for token confirmation page
        localStorage.setItem('controllerIp', ipAddress);
        localStorage.setItem('platform', platform);

        // Get token from ExtremeIQ-Controller
        await authService.getXIQControllerToken(ipAddress, username, password);

        // Navigate to token confirmation page
        navigate('/token-confirm', { replace: true });
      } else {
        // For ExtremePlatformONE, use existing login flow
        localStorage.setItem('platform', 'ExtremePlatformONE');
        localStorage.removeItem('controllerIp'); // Clear controller IP for EP1

        const { user, tokens } = await authService.login({
          username,
          password,
          platform: 'ExtremePlatformONE',
          ipAddress: undefined
        });
        dispatch(loginSuccess({ user, tokens }));
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Login failed. Please try again.';
      setError(errorMsg);
      dispatch(loginFailure(errorMsg));
    } finally {
      setIsLoading(false);
      dispatch(setLoading(false));
    }
  };

  const handleApiTokenLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiToken) {
      setError('Please enter your API token');
      return;
    }
    if (platform === 'ExtremeIQ-Controller' && !ipAddress) {
      setError('Please enter the controller IP address');
      return;
    }

    setIsLoading(true);
    dispatch(setLoading(true));

    try {
      // Store platform information
      localStorage.setItem('platform', platform);

      if (platform === 'ExtremeIQ-Controller') {
        localStorage.setItem('controllerIp', ipAddress);
      } else {
        localStorage.removeItem('controllerIp');
      }

      const { user, tokens } = await authService.login({
        username: 'api-user',
        api_token: apiToken,
        platform,
        ipAddress: platform === 'ExtremeIQ-Controller' ? ipAddress : undefined
      });
      dispatch(loginSuccess({ user, tokens }));
    } catch (err: any) {
      const errorMsg = err.message || 'Login failed. Please try again.';
      setError(errorMsg);
      dispatch(loginFailure(errorMsg));
    } finally {
      setIsLoading(false);
      dispatch(setLoading(false));
    }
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
        <Card sx={{ width: '100%', p: 3 }}>
          {/* Extreme Networks Logo */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
            <ExtremeLogo size="large" variant="full" />
          </Box>

          <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ color: '#6B2E8E', fontWeight: 'bold' }}>
            Wireless API Client
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {/* Spacing */}
          <Box sx={{ mb: 3 }} />

          {/* Platform Selection */}
          <Stack spacing={2} sx={{ mb: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Platform</InputLabel>
              <Select
                value={platform}
                label="Platform"
                onChange={(e) => setPlatform(e.target.value as 'ExtremePlatformONE' | 'ExtremeIQ-Controller')}
                disabled={isLoading}
              >
                <MenuItem value="ExtremePlatformONE">ExtremePlatformONE (Cloud)</MenuItem>
                <MenuItem value="ExtremeIQ-Controller">ExtremeIQ-Controller (On-Premise)</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Controller IP Address"
              placeholder="e.g., 192.168.1.100"
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              disabled={isLoading || platform === 'ExtremePlatformONE'}
              sx={{
                opacity: platform === 'ExtremePlatformONE' ? 0.5 : 1,
                backgroundColor: platform === 'ExtremePlatformONE' ? '#f5f5f5' : 'transparent'
              }}
            />
          </Stack>

          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="login method">
              <Tab label="Credentials" id="auth-tab-0" aria-controls="auth-tabpanel-0" />
              <Tab label="API Token" id="auth-tab-1" aria-controls="auth-tabpanel-1" />
            </Tabs>
          </Box>

          {/* Credentials Tab */}
          <TabPanel value={tabValue} index={0}>
            <Box component="form" onSubmit={handleCredentialsLogin} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                label="Username"
                placeholder="admin@example.com"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                autoComplete="username"
              />
              <TextField
                fullWidth
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                autoComplete="current-password"
              />
              <Button
                fullWidth
                variant="contained"
                type="submit"
                disabled={isLoading}
                sx={{ mt: 2 }}
              >
                {isLoading ? <CircularProgress size={24} /> : 'Login'}
              </Button>
            </Box>
          </TabPanel>

          {/* API Token Tab */}
          <TabPanel value={tabValue} index={1}>
            <Box component="form" onSubmit={handleApiTokenLogin} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                label="API Token"
                placeholder="Paste your API token here"
                value={apiToken}
                onChange={(e) => setApiToken(e.target.value)}
                disabled={isLoading}
                multiline
                rows={3}
                autoComplete="off"
              />
              <Typography variant="caption" color="textSecondary">
                Generate an API token in your Extreme Cloud IQ account settings
              </Typography>
              <Button
                fullWidth
                variant="contained"
                type="submit"
                disabled={isLoading}
                sx={{ mt: 2 }}
              >
                {isLoading ? <CircularProgress size={24} /> : 'Login with Token'}
              </Button>
            </Box>
          </TabPanel>
        </Card>
      </Box>
    </Container>
  );
};
