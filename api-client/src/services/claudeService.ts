import { apiClient } from '../api/apiClient';

// Use backend proxy instead of direct Claude API
const BACKEND_URL = 'http://localhost:3001';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
}

class ClaudeService {
  private conversationHistory: Message[] = [];

  private getToolDefinitions(): ToolDefinition[] {
    return [
      {
        name: 'get_devices',
        description: 'Get list of all managed devices',
        input_schema: {
          type: 'object',
          properties: {
            limit: { type: 'number', description: 'Number of results (default 20)' },
            offset: { type: 'number', description: 'Starting position (default 0)' }
          },
          required: []
        }
      },
      {
        name: 'get_clients',
        description: 'Get list of connected clients/devices',
        input_schema: {
          type: 'object',
          properties: {
            limit: { type: 'number', description: 'Number of results (default 20)' },
            offset: { type: 'number', description: 'Starting position (default 0)' }
          },
          required: []
        }
      },
      {
        name: 'get_network_policies',
        description: 'Get all network policies',
        input_schema: {
          type: 'object',
          properties: {
            limit: { type: 'number', description: 'Number of results (default 20)' }
          },
          required: []
        }
      },
      {
        name: 'get_ssids',
        description: 'Get all SSIDs and wireless networks',
        input_schema: {
          type: 'object',
          properties: {
            limit: { type: 'number', description: 'Number of results (default 20)' }
          },
          required: []
        }
      },
      {
        name: 'get_alerts',
        description: 'Get current alerts and warnings',
        input_schema: {
          type: 'object',
          properties: {
            limit: { type: 'number', description: 'Number of results (default 20)' }
          },
          required: []
        }
      },
      {
        name: 'reboot_device',
        description: 'Reboot a specific device',
        input_schema: {
          type: 'object',
          properties: {
            device_id: { type: 'string', description: 'The ID of the device to reboot' }
          },
          required: ['device_id']
        }
      }
    ];
  }

  private async executeToolCall(toolName: string, toolInput: Record<string, any>): Promise<any> {
    console.log(`🔧 Executing tool: ${toolName}`, toolInput);

    try {
      switch (toolName) {
        case 'get_devices':
          return await apiClient.get('/xiq/v1/devices', {
            limit: toolInput.limit || 20,
            offset: toolInput.offset || 0
          });

        case 'get_clients':
          return await apiClient.get('/xiq/v1/clients', {
            limit: toolInput.limit || 20,
            offset: toolInput.offset || 0
          });

        case 'get_network_policies':
          return await apiClient.get('/xiq/v1/network-policies', {
            limit: toolInput.limit || 20
          });

        case 'get_ssids':
          return await apiClient.get('/xiq/v1/ssids', {
            limit: toolInput.limit || 20
          });

        case 'get_alerts':
          return await apiClient.get('/xiq/v1/alerts', {
            limit: toolInput.limit || 20
          });

        case 'reboot_device':
          return await apiClient.post(`/xiq/v1/devices/${toolInput.device_id}/reboot`);

        default:
          throw new Error(`Unknown tool: ${toolName}`);
      }
    } catch (error: any) {
      console.error(`Tool execution error: ${toolName}`, error);
      throw error;
    }
  }

  async chat(userMessage: string): Promise<string> {
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    try {
      console.log('📡 Sending request to backend proxy at', BACKEND_URL);

      // Get token from localStorage
      const token = localStorage.getItem('jwt_token');
      const controllerToken = localStorage.getItem('controllerToken');
      const platform = localStorage.getItem('platform') || 'ExtremePlatformONE';
      const controllerIp = localStorage.getItem('controllerIp');

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Platform': platform
      };

      // Add authorization token
      if (controllerToken) {
        headers['Authorization'] = `Bearer ${controllerToken}`;
      } else if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Add controller IP if available
      if (controllerIp) {
        headers['X-Controller-IP'] = controllerIp;
      }

      console.log(`📍 Platform: ${platform}, Controller IP: ${controllerIp || 'N/A'}`);

      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: this.conversationHistory
        })
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMessage = data.response || data.message || data.text || '';

      // Check if response is empty
      if (!assistantMessage || assistantMessage.trim() === '') {
        console.warn('Empty response from backend');
        throw new Error('Received empty response from Claude. The question might be too complex or the API rate limit was reached. Please try again.');
      }

      this.conversationHistory.push({
        role: 'assistant',
        content: assistantMessage
      });

      return assistantMessage;
    } catch (error: any) {
      console.error('Chat error:', error);
      throw new Error(error.message || 'Failed to get response from backend');
    }
  }

  clearHistory(): void {
    this.conversationHistory = [];
  }

  getHistory(): Message[] {
    return [...this.conversationHistory];
  }
}

export const claudeService = new ClaudeService();
