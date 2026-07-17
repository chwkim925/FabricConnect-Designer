import { ApiSchema } from '../types/api.types';

export const ENDPOINT_SCHEMA: ApiSchema = {
  // Device Management
  'GET /devices': {
    method: 'GET',
    category: 'Device Management',
    description: 'Retrieve all managed devices',
    parameters: {
      limit: {
        type: 'number',
        required: false,
        default: 20,
        description: 'Number of results per page'
      },
      offset: {
        type: 'number',
        required: false,
        default: 0,
        description: 'Starting position'
      },
      filter: {
        type: 'string',
        required: false,
        description: 'Filter by device properties',
        placeholder: 'e.g., status=online'
      }
    }
  },

  'GET /devices/{id}': {
    method: 'GET',
    category: 'Device Management',
    description: 'Get specific device details',
    pathParams: {
      id: {
        type: 'string',
        required: true,
        description: 'Device ID'
      }
    }
  },

  'POST /devices': {
    method: 'POST',
    category: 'Device Management',
    description: 'Onboard new device',
    requestBodySchema: {
      serial_number: { type: 'string', required: true, description: 'Device serial number' },
      mac_address: { type: 'string', required: true, description: 'Device MAC address' },
      device_name: { type: 'string', required: false, description: 'Device name' }
    }
  },

  'DELETE /devices/{id}': {
    method: 'DELETE',
    category: 'Device Management',
    description: 'Remove device from management',
    pathParams: {
      id: {
        type: 'string',
        required: true,
        description: 'Device ID'
      }
    }
  },

  'POST /devices/{id}/:reboot': {
    method: 'POST',
    category: 'Device Management',
    description: 'Trigger device reboot',
    pathParams: {
      id: {
        type: 'string',
        required: true,
        description: 'Device ID'
      }
    }
  },

  'PUT /devices/{id}/managed': {
    method: 'PUT',
    category: 'Device Management',
    description: 'Set device as managed',
    pathParams: {
      id: {
        type: 'string',
        required: true,
        description: 'Device ID'
      }
    }
  },

  // Network Policy
  'GET /network-policies': {
    method: 'GET',
    category: 'Network Policy',
    description: 'List all network policies with pagination',
    parameters: {
      page: {
        type: 'number',
        required: false,
        default: 1,
        description: 'Page number'
      },
      limit: {
        type: 'number',
        required: false,
        default: 10,
        description: 'Results per page'
      }
    }
  },

  'POST /network-policies': {
    method: 'POST',
    category: 'Network Policy',
    description: 'Create new network policy',
    requestBodySchema: {
      name: { type: 'string', required: true, description: 'Policy name' },
      description: { type: 'string', required: false, description: 'Policy description' },
      type: {
        type: 'select',
        required: true,
        description: 'Policy type',
        enum: ['NETWORK_ACCESS_AND_BRANCH_ROUTING', 'SWITCHING_AND_BRANCH_ROUTING', 'WIRELESS_ACCESS'],
        placeholder: 'Select policy type'
      }
    }
  },

  'GET /network-policies/{id}': {
    method: 'GET',
    category: 'Network Policy',
    description: 'Get specific policy configuration',
    pathParams: {
      id: {
        type: 'string',
        required: true,
        description: 'Policy ID'
      }
    }
  },

  'PUT /network-policies/{id}': {
    method: 'PUT',
    category: 'Network Policy',
    description: 'Update network policy',
    pathParams: {
      id: {
        type: 'string',
        required: true,
        description: 'Policy ID'
      }
    },
    requestBodySchema: {
      name: { type: 'string', required: false, description: 'Policy name' },
      description: { type: 'string', required: false, description: 'Policy description' },
      type: { type: 'string', required: false, description: 'Policy type' }
    }
  },

  'DELETE /network-policies/{id}': {
    method: 'DELETE',
    category: 'Network Policy',
    description: 'Delete network policy',
    pathParams: {
      id: {
        type: 'string',
        required: true,
        description: 'Policy ID'
      }
    }
  },

  // SSID Configuration
  'GET /ssids': {
    method: 'GET',
    category: 'SSID Configuration',
    description: 'View all SSIDs',
    parameters: {
      limit: { type: 'number', required: false, default: 20 },
      offset: { type: 'number', required: false, default: 0 }
    }
  },

  'POST /ssids/{id}/psk': {
    method: 'POST',
    category: 'SSID Configuration',
    description: 'Configure Pre-Shared Key authentication',
    pathParams: {
      id: { type: 'string', required: true, description: 'SSID ID' }
    },
    requestBodySchema: {
      passphrase: { type: 'string', required: true, description: 'PSK passphrase' }
    }
  },

  'PUT /ssids/{id}/password': {
    method: 'PUT',
    category: 'SSID Configuration',
    description: 'Update SSID password',
    pathParams: {
      id: { type: 'string', required: true, description: 'SSID ID' }
    },
    requestBodySchema: {
      password: { type: 'string', required: true, description: 'New password' }
    }
  },

  // Client Management
  'GET /clients/active': {
    method: 'GET',
    category: 'Client Management',
    description: 'Get all connected clients',
    parameters: {
      limit: { type: 'number', required: false, default: 20 },
      offset: { type: 'number', required: false, default: 0 },
      mac_address: { type: 'string', required: false, description: 'Filter by MAC address' }
    }
  },

  'GET /clients/{id}': {
    method: 'GET',
    category: 'Client Management',
    description: 'Get specific client information',
    pathParams: {
      id: { type: 'string', required: true, description: 'Client ID' }
    }
  },

  'DELETE /clients/{mac}': {
    method: 'DELETE',
    category: 'Client Management',
    description: 'Remove client from management',
    pathParams: {
      mac: { type: 'string', required: true, description: 'Client MAC address' }
    }
  },

  // Alerts & Reporting
  'GET /alerts': {
    method: 'GET',
    category: 'Alerts & Reporting',
    description: 'Retrieve all alerts',
    parameters: {
      limit: { type: 'number', required: false, default: 20 },
      offset: { type: 'number', required: false, default: 0 }
    }
  },

  'POST /alerts/acknowledge': {
    method: 'POST',
    category: 'Alerts & Reporting',
    description: 'Mark alerts as acknowledged',
    requestBodySchema: {
      alert_ids: { type: 'array', required: true, description: 'List of alert IDs' }
    }
  },

  'GET /alert-policies': {
    method: 'GET',
    category: 'Alerts & Reporting',
    description: 'View alert policy configurations',
    parameters: {
      limit: { type: 'number', required: false, default: 20 }
    }
  },

  'POST /alert-policies': {
    method: 'POST',
    category: 'Alerts & Reporting',
    description: 'Create new alert rule',
    requestBodySchema: {
      name: { type: 'string', required: true, description: 'Alert policy name' },
      condition: { type: 'string', required: true, description: 'Alert condition' }
    }
  },

  'DELETE /alert-policies/{id}': {
    method: 'DELETE',
    category: 'Alerts & Reporting',
    description: 'Remove alert policy',
    pathParams: {
      id: { type: 'string', required: true, description: 'Policy ID' }
    }
  },

  // Authentication
  'POST /auth/login': {
    method: 'POST',
    category: 'Authentication',
    description: 'User login with credentials',
    requestBodySchema: {
      username: { type: 'string', required: true, description: 'Username or email' },
      password: { type: 'string', required: true, description: 'Password' }
    }
  },

  'POST /auth/logout': {
    method: 'POST',
    category: 'Authentication',
    description: 'End current session',
  },

  'POST /auth/apitoken': {
    method: 'POST',
    category: 'Authentication',
    description: 'Generate long-lived API token',
    requestBodySchema: {
      description: { type: 'string', required: false, description: 'Token description' },
      expire_time: { type: 'number', required: false, description: 'Token expiration time (unix timestamp)' }
    }
  },

  // Infrastructure
  'GET /vlan-profile': {
    method: 'GET',
    category: 'Infrastructure',
    description: 'List VLAN profiles',
    parameters: {
      limit: { type: 'number', required: false, default: 20 },
      offset: { type: 'number', required: false, default: 0 }
    }
  },

  'POST /vlan-profile': {
    method: 'POST',
    category: 'Infrastructure',
    description: 'Create VLAN profile',
    requestBodySchema: {
      vlan_id: { type: 'number', required: true, description: 'VLAN ID' },
      name: { type: 'string', required: true, description: 'VLAN name' }
    }
  },

  'GET /user-profile': {
    method: 'GET',
    category: 'Infrastructure',
    description: 'List user profiles',
    parameters: {
      limit: { type: 'number', required: false, default: 20 }
    }
  },

  'POST /user-profile': {
    method: 'POST',
    category: 'Infrastructure',
    description: 'Create user profile',
    requestBodySchema: {
      username: { type: 'string', required: true, description: 'Username' },
      password: { type: 'string', required: true, description: 'Password' }
    }
  }
};

export const ENDPOINT_CATEGORIES = [
  'Device Management',
  'Network Policy',
  'SSID Configuration',
  'Client Management',
  'Alerts & Reporting',
  'Authentication',
  'Infrastructure'
];

export function getEndpointsByCategory(category: string): Array<{ endpoint: string; data: typeof ENDPOINT_SCHEMA[string] }> {
  return Object.entries(ENDPOINT_SCHEMA)
    .filter(([_, data]) => data.category === category)
    .map(([endpoint, data]) => ({ endpoint, data }));
}
