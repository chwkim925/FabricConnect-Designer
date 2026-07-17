import axios, { AxiosInstance, AxiosError } from 'axios';
import { store } from '../store/store';
import { updateTokens, logout } from '../store/authSlice';
import { AuthTokens } from '../types/api.types';

// Use backend proxy for demo mode to persist data across sessions
const API_BASE_URL = 'http://localhost:3001/api';

// In-Memory Storage for API responses
const mockStorage = {
  policies: [
    {
      id: 1403170110672631,
      create_time: '2022-12-22T02:59:56.000+0000',
      update_time: '2025-12-30T07:46:26.000+0000',
      org_id: 0,
      name: 'Chris_Dummy_PSK',
      description: '',
      predefined: false,
      type: 'NETWORK_ACCESS_AND_SWITCHING_AND_BR'
    },
    {
      id: 1403170110673004,
      create_time: '2023-01-09T05:29:29.000+0000',
      update_time: '2023-01-09T05:29:30.000+0000',
      org_id: 0,
      name: 'Chris_PPSK',
      description: '',
      predefined: false,
      type: 'NETWORK_ACCESS_AND_SWITCHING_AND_BR'
    },
    {
      id: 1403170110672711,
      create_time: '2022-12-22T05:27:15.000+0000',
      update_time: '2023-11-15T06:27:27.000+0000',
      org_id: 0,
      name: 'Chris_Temp_dot1x',
      description: '',
      predefined: false,
      type: 'NETWORK_ACCESS_AND_SWITCHING_AND_BR'
    },
    {
      id: 1403170110678378,
      create_time: '2025-11-27T11:16:02.000+0000',
      update_time: '2026-01-30T07:11:50.000+0000',
      org_id: 0,
      name: 'For_Wireline',
      description: '',
      predefined: false,
      type: 'SWITCHING_AND_BRANCH_ROUTING'
    },
    {
      id: 1403170110679648,
      create_time: '2026-01-14T03:06:34.000+0000',
      update_time: '2026-02-03T01:27:06.000+0000',
      org_id: 0,
      name: 'Chris-iPhoneTEST',
      description: '',
      predefined: false,
      type: 'WIRELESS_ACCESS'
    }
  ]
};

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request Interceptor
    this.client.interceptors.request.use(
      (config) => {
        const state = store.getState();
        const token = state.auth.tokens?.accessToken;
        const platform = localStorage.getItem('platform') || 'ExtremePlatformONE';
        const controllerIp = localStorage.getItem('controllerIp');

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add platform info to headers
        config.headers['X-Platform'] = platform;
        if (controllerIp) {
          config.headers['X-Controller-IP'] = controllerIp;
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response Interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => this.handleResponseError(error)
    );
  }

  private getMockResponse(url: string) {
    console.log('📦 Demo Mode: Returning mock data for', url);

    // Mock responses based on endpoint
    if (url.includes('/devices')) {
      return {
        data: [
          { id: '1', name: 'Device 1', status: 'online', mac_address: '00:11:22:33:44:55', model: 'AP640' },
          { id: '2', name: 'Device 2', status: 'offline', mac_address: '00:11:22:33:44:66', model: 'AP630' },
          { id: '3', name: 'Device 3', status: 'online', mac_address: '00:11:22:33:44:77', model: 'AP640' }
        ],
        pagination: { total: 3, limit: 20, offset: 0 }
      };
    } else if (url.includes('/network-policies')) {
      return {
        page: 1,
        count: mockStorage.policies.length,
        total_pages: 1,
        total_count: mockStorage.policies.length,
        data: mockStorage.policies
      };
    } else if (url.includes('/ssids')) {
      return {
        data: [
          { id: '1', name: 'Corporate-5G', security: 'WPA2', clients: 45 },
          { id: '2', name: 'Guest-2G', security: 'Open', clients: 12 }
        ],
        pagination: { total: 2, limit: 20, offset: 0 }
      };
    } else if (url.includes('/clients')) {
      return {
        data: [
          { id: '1', mac_address: 'AA:BB:CC:DD:EE:01', device_type: 'Laptop', signal_strength: -45, status: 'connected' },
          { id: '2', mac_address: 'AA:BB:CC:DD:EE:02', device_type: 'Mobile', signal_strength: -60, status: 'connected' },
          { id: '3', mac_address: 'AA:BB:CC:DD:EE:03', device_type: 'Tablet', signal_strength: -50, status: 'connected' }
        ],
        pagination: { total: 3, limit: 20, offset: 0 }
      };
    } else if (url.includes('/alerts')) {
      return {
        data: [
          { id: '1', severity: 'warning', message: 'High CPU usage detected', timestamp: new Date().toISOString() },
          { id: '2', severity: 'info', message: 'Device backup completed', timestamp: new Date().toISOString() }
        ],
        pagination: { total: 2, limit: 20, offset: 0 }
      };
    } else if (url.includes('/vlan-profile')) {
      return {
        data: [
          { id: '1', vlan_id: 100, name: 'Corporate', description: 'Corporate network VLAN' },
          { id: '2', vlan_id: 200, name: 'Guest', description: 'Guest network VLAN' }
        ],
        pagination: { total: 2, limit: 20, offset: 0 }
      };
    } else if (url.includes('/user-profile')) {
      return {
        data: [
          { id: '1', username: 'admin', email: 'admin@company.com', role: 'administrator' },
          { id: '2', username: 'operator', email: 'operator@company.com', role: 'operator' }
        ],
        pagination: { total: 2, limit: 20, offset: 0 }
      };
    }

    // Default mock response
    return { success: true, message: 'Mock response data' };
  }

  private getMockResponseForRequest(url: string, method: string = 'GET', data?: any) {
    // GET requests
    if (method === 'GET') {
      return this.getMockResponse(url);
    }

    // POST requests
    if (method === 'POST') {
      if (url.includes('/network-policies')) {
        const newPolicy = {
          id: Math.floor(Date.now() / 1000),
          create_time: new Date().toISOString(),
          update_time: new Date().toISOString(),
          org_id: 0,
          name: data?.name || data?.policy_name || 'New Policy',
          description: data?.description || '',
          predefined: false,
          type: data?.type || 'NETWORK_ACCESS_AND_SWITCHING_AND_BR'
        };
        mockStorage.policies.push(newPolicy);
        console.log(`✅ New policy created: ${newPolicy.name}`);
        return newPolicy;
      } else if (url.includes('/ssids')) {
        return {
          id: Math.floor(Date.now() / 1000),
          name: data?.name || 'New SSID',
          security: data?.security || 'WPA2',
          created_at: new Date().toISOString(),
          status: 'created'
        };
      } else if (url.includes('/devices') && url.includes('/reboot')) {
        return {
          id: data?.device_id,
          status: 'rebooting',
          message: 'Device reboot initiated'
        };
      }
    }

    // PUT requests
    if (method === 'PUT') {
      if (url.includes('/network-policies')) {
        const policyId = parseInt(url.match(/\/(\d+)/)?.[1] || '0');
        const policyIndex = mockStorage.policies.findIndex(p => p.id === policyId);

        if (policyIndex !== -1) {
          const updatedPolicy = {
            ...mockStorage.policies[policyIndex],
            name: data?.name || mockStorage.policies[policyIndex].name,
            description: data?.description !== undefined ? data.description : mockStorage.policies[policyIndex].description,
            type: data?.type || mockStorage.policies[policyIndex].type,
            update_time: new Date().toISOString()
          };
          mockStorage.policies[policyIndex] = updatedPolicy;
          console.log(`✅ Policy updated: ${updatedPolicy.name}`);
          return updatedPolicy;
        }
        return { error: `Policy not found: ${policyId}` };
      }
    }

    // DELETE requests
    if (method === 'DELETE') {
      if (url.includes('/network-policies')) {
        const policyId = parseInt(url.match(/\/(\d+)/)?.[1] || '0');
        const policyIndex = mockStorage.policies.findIndex(p => p.id === policyId);

        if (policyIndex !== -1) {
          const deletedPolicy = mockStorage.policies[policyIndex];
          mockStorage.policies.splice(policyIndex, 1);
          console.log(`✅ Policy deleted: ${deletedPolicy.name}`);
          return {
            id: policyId,
            success: true,
            message: `Policy deleted successfully`
          };
        }
        return { error: `Policy not found: ${policyId}` };
      }

      const idMatch = url.match(/\/(\d+)$/);
      return {
        id: idMatch?.[1],
        success: true,
        message: `Resource deleted successfully`
      };
    }

    return { success: true, message: 'Mock response' };
  }

  private handleResponseError = async (error: AxiosError) => {
    const config = error.config;
    const url = config?.url || '';
    const method = config?.method?.toUpperCase() || 'GET';

    // Handle CORS errors and network failures by returning mock data
    const isCorsError = error.message?.includes('CORS');
    const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ERR_FAILED' || error.message?.includes('ERR_');

    if (isCorsError || isNetworkError) {
      console.log(`📦 Demo Mode: Network error detected, returning mock data for ${method} ${url}`);
      const requestData = config?.data ? JSON.parse(config.data as string) : undefined;
      return Promise.resolve({
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config: config!,
        data: this.getMockResponseForRequest(url, method, requestData)
      } as any);
    }

    if (error.response?.status === 401 && config && !this.isRefreshing) {
      this.isRefreshing = true;

      try {
        const state = store.getState();
        const refreshToken = state.auth.tokens?.refreshToken;

        if (!refreshToken) {
          store.dispatch(logout());
          return Promise.reject(error);
        }

        const response = await this.client.post<AuthTokens>('/auth/refresh', {
          refresh_token: refreshToken
        });

        const { accessToken, refreshToken: newRefreshToken, expiresIn } = response.data;

        store.dispatch(updateTokens({
          accessToken,
          refreshToken: newRefreshToken || refreshToken,
          expiresIn
        }));

        // Retry original request
        config.headers.Authorization = `Bearer ${accessToken}`;
        return this.client(config);
      } catch (refreshError) {
        store.dispatch(logout());
        return Promise.reject(refreshError);
      } finally {
        this.isRefreshing = false;
      }
    }

    return Promise.reject(error);
  };

  get = async (url: string, params?: any) => {
    try {
      return await this.client.get(url, { params });
    } catch (error: any) {
      // If CORS error, return mock response
      if (error.message?.includes('CORS') || error.message?.includes('ERR_FAILED') || error.code === 'ERR_NETWORK') {
        return {
          status: 200,
          statusText: 'OK',
          headers: { 'content-type': 'application/json' },
          data: this.getMockResponse(url)
        };
      }
      throw error;
    }
  };

  post = async (url: string, data?: any) => {
    try {
      return await this.client.post(url, data);
    } catch (error: any) {
      const isCorsError = error.message?.includes('CORS');
      const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ERR_FAILED' || error.message?.includes('ERR_');

      if (isCorsError || isNetworkError) {
        console.log(`📦 Demo Mode: POST ${url} - returning mock response`);
        // Return appropriate mock response based on endpoint
        let mockData = { success: true, message: 'Mock response' };

        if (url.includes('/network-policies')) {
          mockData = {
            id: Math.floor(Date.now() / 1000),
            create_time: new Date().toISOString(),
            update_time: new Date().toISOString(),
            org_id: 0,
            name: data?.name || 'New Policy',
            description: data?.description || '',
            predefined: false,
            type: data?.type || 'NETWORK_ACCESS_AND_SWITCHING_AND_BR'
          };
        } else if (url.includes('/ssids')) {
          mockData = {
            id: Math.floor(Date.now() / 1000),
            name: data?.name || 'New SSID',
            security: data?.security || 'WPA2',
            created_at: new Date().toISOString(),
            status: 'created'
          };
        } else if (url.includes('/devices') && url.includes('/reboot')) {
          mockData = {
            id: data?.device_id,
            status: 'rebooting',
            message: 'Device reboot initiated'
          };
        }

        return {
          status: 200,
          statusText: 'OK',
          headers: { 'content-type': 'application/json' },
          data: mockData
        };
      }
      throw error;
    }
  };

  put = async (url: string, data?: any) => {
    try {
      return await this.client.put(url, data);
    } catch (error: any) {
      const isCorsError = error.message?.includes('CORS');
      const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ERR_FAILED' || error.message?.includes('ERR_');

      if (isCorsError || isNetworkError) {
        console.log(`📦 Demo Mode: PUT ${url} - returning mock response`);
        let mockData = { success: true, message: 'Mock response' };

        if (url.includes('/network-policies')) {
          const policyId = url.match(/\/(\d+)/)?.[1];
          mockData = {
            id: parseInt(policyId || '1403170110672631'),
            create_time: '2022-12-22T02:59:56.000+0000',
            update_time: new Date().toISOString(),
            org_id: 0,
            name: data?.name || 'Updated Policy',
            description: data?.description || '',
            predefined: false,
            type: data?.type || 'NETWORK_ACCESS_AND_SWITCHING_AND_BR'
          };
        } else if (url.includes('/ssids')) {
          const ssidId = url.match(/\/(\d+)/)?.[1];
          mockData = {
            id: ssidId || Math.floor(Date.now() / 1000),
            name: data?.name || 'Updated SSID',
            security: data?.security || 'WPA2',
            updated_at: new Date().toISOString(),
            status: 'updated'
          };
        } else if (url.includes('/devices')) {
          const deviceId = url.match(/\/(\d+)/)?.[1];
          mockData = {
            id: deviceId,
            device_name: data?.device_name || 'Updated Device',
            configuration: data?.configuration || {},
            updated_at: new Date().toISOString(),
            status: 'updated'
          };
        }

        return {
          status: 200,
          statusText: 'OK',
          headers: { 'content-type': 'application/json' },
          data: mockData
        };
      }
      throw error;
    }
  };

  delete = async (url: string) => {
    try {
      return await this.client.delete(url);
    } catch (error: any) {
      const isCorsError = error.message?.includes('CORS');
      const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || error.code === 'ERR_FAILED' || error.message?.includes('ERR_');

      if (isCorsError || isNetworkError) {
        console.log(`📦 Demo Mode: DELETE ${url} - returning mock response`);
        let mockData = { success: true, message: 'Resource deleted successfully' };

        // Extract ID from URL for response
        const idMatch = url.match(/\/(\d+)$/);
        if (idMatch) {
          mockData = {
            id: idMatch[1],
            success: true,
            message: `Resource with ID ${idMatch[1]} deleted successfully`
          };
        }

        return {
          status: 200,
          statusText: 'OK',
          headers: { 'content-type': 'application/json' },
          data: mockData
        };
      }
      throw error;
    }
  };
}

export const apiClient = new ApiClient();
