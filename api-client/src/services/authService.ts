import { apiClient } from '../api/apiClient';
import { AuthTokens, User } from '../types/api.types';

export interface LoginPayload {
  username: string;
  password?: string;
  api_token?: string;
  platform?: 'ExtremePlatformONE' | 'ExtremeIQ-Controller';
  ipAddress?: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
}

export interface XIQControllerTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

class AuthService {
  // Mock JWT token generator for testing
  private generateMockToken(): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: 'test-user',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days
    }));
    const signature = btoa('mock-signature');
    return `${header}.${payload}.${signature}`;
  }

  async login(payload: LoginPayload): Promise<{ user: User; tokens: AuthTokens }> {
    try {
      // Store platform and controller info
      const platform = payload.platform || 'ExtremePlatformONE';
      let ipAddress = payload.ipAddress || '';

      // Auto-append port 5825 for ExtremeIQ-Controller if not already present
      if (platform === 'ExtremeIQ-Controller' && ipAddress && !ipAddress.includes(':5825')) {
        ipAddress = `${ipAddress}:5825`;
      }

      localStorage.setItem('platform', platform);

      // Store or remove controllerIp based on platform
      if (platform === 'ExtremeIQ-Controller' && ipAddress) {
        localStorage.setItem('controllerIp', ipAddress);
      } else {
        localStorage.removeItem('controllerIp');
      }

      console.log(`🔐 Platform: ${platform}, Controller IP: ${ipAddress || 'N/A'}`);

      // JWT Access Token 방식 (login 엔드포인트에서 받은 토큰)
      if (payload.api_token) {
        console.log(`🔐 JWT Access Token Login - Using token directly on ${platform}`);

        const tokens: AuthTokens = {
          accessToken: payload.api_token,
          refreshToken: '',
          expiresIn: 7 * 24 * 60 * 60 // 7 days
        };

        const user: User = {
          username: 'api-user',
          email: 'api-user@extremenetworks.com'
        };

        console.log('✅ Access token set successfully');
        return { user, tokens };
      }

      // Username/Password 방식
      console.log(`🔐 Username/Password Login - Calling ${platform} API`);

      const response = await apiClient.post('/login', {
        username: payload.username,
        password: payload.password
      });

      const tokens: AuthTokens = {
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token || '',
        expiresIn: response.data.expires_in
      };

      const user: User = {
        username: payload.username,
        email: payload.username
      };

      console.log('✅ Login successful:', user.username);
      return { user, tokens };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Login failed';
      console.error('❌ Login error:', errorMsg);
      throw new Error(errorMsg);
    }
  }

  async logout(): Promise<void> {
    try {
      // Mock logout - real implementation will call API
      console.log('🔓 Logged out');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  async generateApiToken(_description?: string, _expireTime?: number): Promise<string> {
    try {
      // Mock token generation
      return this.generateMockToken();
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to generate API token');
    }
  }

  async getXIQControllerToken(ipAddress: string, username: string, password: string): Promise<string> {
    try {
      console.log(`🔐 Requesting XIQ-C token via backend proxy...`);

      // Auto-append port 5825 if not already present
      const fullIpAddress = ipAddress.includes(':') ? ipAddress : `${ipAddress}:5825`;
      console.log(`📍 Connecting to XIQ-C at ${fullIpAddress}`);

      // Use backend proxy to avoid CORS issues
      const response = await fetch('http://localhost:3001/api/xiqc-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ipAddress: fullIpAddress,
          username,
          password
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || `Failed to obtain token: ${response.statusText}`);
      }

      const data: XIQControllerTokenResponse = await response.json();

      // Store controller token in localStorage
      localStorage.setItem('controllerToken', data.access_token);
      localStorage.setItem('controllerTokenExpiresIn', String(data.expires_in));
      localStorage.setItem('controllerTokenTimestamp', String(Date.now()));

      console.log('✅ ExtremeIQ-Controller Token obtained successfully');
      return data.access_token;
    } catch (error: any) {
      const errorMsg = error.message || 'Failed to obtain ExtremeIQ-Controller token';
      console.error('❌ Token acquisition error:', errorMsg);
      throw new Error(errorMsg);
    }
  }

  getControllerToken(): string | null {
    return localStorage.getItem('controllerToken');
  }

  isControllerTokenExpired(): boolean {
    const timestamp = localStorage.getItem('controllerTokenTimestamp');
    const expiresIn = localStorage.getItem('controllerTokenExpiresIn');

    if (!timestamp || !expiresIn) {
      return true;
    }

    const now = Date.now();
    const expirationTime = parseInt(timestamp) + (parseInt(expiresIn) * 1000);

    return now > expirationTime;
  }

  clearControllerToken(): void {
    localStorage.removeItem('controllerToken');
    localStorage.removeItem('controllerTokenExpiresIn');
    localStorage.removeItem('controllerTokenTimestamp');
  }
}

export const authService = new AuthService();
