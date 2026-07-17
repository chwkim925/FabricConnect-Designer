import { ApiSchema } from '../types/api.types';

export const XIIQC_ENDPOINT_SCHEMA: ApiSchema = {
  // Device Management (AccessPointManager)
  'GET /aps': {
    method: 'GET',
    category: 'Device Management',
    description: 'Get list of all access points',
    parameters: {
      brief: {
        type: 'string',
        required: false,
        default: 'true',
        description: 'Include basic AP information'
      },
      inventory: {
        type: 'string',
        required: false,
        default: 'false',
        description: 'Include AP inventory information'
      }
    }
  },

  'GET /aps/query': {
    method: 'GET',
    category: 'Device Management',
    description: 'Get filtered list of access points',
    parameters: {
      query: {
        type: 'string',
        required: false,
        description: 'Query string to filter AP list'
      }
    }
  },

  'POST /aps/create': {
    method: 'POST',
    category: 'Device Management',
    description: 'Create new access point',
    requestBodySchema: {
      apName: { type: 'string', required: true, description: 'AP name' },
      serialNumber: { type: 'string', required: true, description: 'AP serial number' },
      description: { type: 'string', required: false, description: 'AP description' }
    }
  },

  'PUT /aps/reboot': {
    method: 'PUT',
    category: 'Device Management',
    description: 'Reboot access points',
    requestBodySchema: {
      serialNumbers: { type: 'object', required: true, description: 'List of AP serial numbers' }
    }
  },

  'DELETE /aps/list': {
    method: 'DELETE',
    category: 'Device Management',
    description: 'Delete access points',
    requestBodySchema: {
      serialNumbers: { type: 'object', required: true, description: 'List of AP serial numbers to delete' }
    }
  },

  // Client Management (StationManager)
  'GET /stations': {
    method: 'GET',
    category: 'Client Management',
    description: 'Get list of all connected clients',
    parameters: {
      limit: { type: 'number', required: false, default: 20, description: 'Number of results per page' },
      offset: { type: 'number', required: false, default: 0, description: 'Starting position' }
    }
  },

  'GET /stations/query': {
    method: 'GET',
    category: 'Client Management',
    description: 'Get filtered list of clients',
    parameters: {
      query: {
        type: 'string',
        required: false,
        description: 'Query string to filter clients'
      }
    }
  },

  'GET /stations/{macAddress}': {
    method: 'GET',
    category: 'Client Management',
    description: 'Get specific client information',
    pathParams: {
      macAddress: { type: 'string', required: true, description: 'Client MAC address' }
    }
  },

  // Service Management (SSID/WLAN)
  'GET /services': {
    method: 'GET',
    category: 'SSID Configuration',
    description: 'Get all services/SSIDs',
    parameters: {
      limit: { type: 'number', required: false, default: 20 },
      offset: { type: 'number', required: false, default: 0 }
    }
  },

  'POST /services': {
    method: 'POST',
    category: 'SSID Configuration',
    description: 'Create new service/SSID',
    requestBodySchema: {
      name: { type: 'string', required: true, description: 'Service name' },
      ssid: { type: 'string', required: true, description: 'SSID name' },
      securityType: { type: 'string', required: false, description: 'Security type (WPA2, Open, etc)' }
    }
  },

  'PUT /services/{serviceId}': {
    method: 'PUT',
    category: 'SSID Configuration',
    description: 'Update service/SSID',
    pathParams: {
      serviceId: { type: 'string', required: true, description: 'Service ID' }
    },
    requestBodySchema: {
      name: { type: 'string', required: false, description: 'Service name' },
      ssid: { type: 'string', required: false, description: 'SSID name' }
    }
  },

  'DELETE /services/{serviceId}': {
    method: 'DELETE',
    category: 'SSID Configuration',
    description: 'Delete service/SSID',
    pathParams: {
      serviceId: { type: 'string', required: true, description: 'Service ID' }
    }
  },

  // Policy Management (AAAPolicyManager)
  'GET /policies': {
    method: 'GET',
    category: 'Network Policy',
    description: 'Get all network policies',
    parameters: {
      page: { type: 'number', required: false, default: 1, description: 'Page number' },
      limit: { type: 'number', required: false, default: 10, description: 'Results per page' }
    }
  },

  'POST /policies': {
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
        enum: ['ACCESS_CONTROL', 'QOS', 'BANDWIDTH_MANAGEMENT', 'DEVICE_CONTROL'],
        placeholder: 'Select policy type'
      }
    }
  },

  'GET /policies/{policyId}': {
    method: 'GET',
    category: 'Network Policy',
    description: 'Get specific policy',
    pathParams: {
      policyId: { type: 'string', required: true, description: 'Policy ID' }
    }
  },

  'PUT /policies/{policyId}': {
    method: 'PUT',
    category: 'Network Policy',
    description: 'Update network policy',
    pathParams: {
      policyId: { type: 'string', required: true, description: 'Policy ID' }
    },
    requestBodySchema: {
      name: { type: 'string', required: false, description: 'Policy name' },
      description: { type: 'string', required: false, description: 'Policy description' }
    }
  },

  'DELETE /policies/{policyId}': {
    method: 'DELETE',
    category: 'Network Policy',
    description: 'Delete network policy',
    pathParams: {
      policyId: { type: 'string', required: true, description: 'Policy ID' }
    }
  },

  // Logging & Events
  'GET /logging/events': {
    method: 'GET',
    category: 'Alerts & Reporting',
    description: 'Get controller event logs',
    parameters: {
      startTime: { type: 'number', required: false, description: 'Start time in milliseconds' },
      endTime: { type: 'number', required: false, description: 'End time in milliseconds' }
    }
  },

  'GET /logging/events/query': {
    method: 'GET',
    category: 'Alerts & Reporting',
    description: 'Get filtered event logs',
    parameters: {
      query: { type: 'string', required: false, description: 'Query string to filter events' },
      startTime: { type: 'number', required: false, description: 'Start time in milliseconds' },
      endTime: { type: 'number', required: false, description: 'End time in milliseconds' }
    }
  },

  'GET /logging/aps/events/query': {
    method: 'GET',
    category: 'Alerts & Reporting',
    description: 'Get AP event logs',
    parameters: {
      query: { type: 'string', required: false, description: 'Query string to filter AP events' },
      startTime: { type: 'number', required: false, description: 'Start time in milliseconds' },
      endTime: { type: 'number', required: false, description: 'End time in milliseconds' }
    }
  },

  'GET /logging/stations/events/query': {
    method: 'GET',
    category: 'Alerts & Reporting',
    description: 'Get station/client event logs',
    parameters: {
      query: { type: 'string', required: false, description: 'Query string to filter client events' },
      startTime: { type: 'number', required: false, description: 'Start time in milliseconds' },
      endTime: { type: 'number', required: false, description: 'End time in milliseconds' }
    }
  },

  // System Information
  'GET /license': {
    method: 'GET',
    category: 'System Information',
    description: 'Get controller license information'
  },

  'GET /flashmemory/status': {
    method: 'GET',
    category: 'System Information',
    description: 'Get USB flash memory status'
  },

  'GET /configuration/backupfilelist': {
    method: 'GET',
    category: 'System Information',
    description: 'Get list of backup files'
  }
};

export const XIIQC_ENDPOINT_CATEGORIES = [
  'Device Management',
  'Client Management',
  'SSID Configuration',
  'Network Policy',
  'Alerts & Reporting',
  'System Information'
];

export const getXIIQCEndpointsByCategory = (category: string) => {
  return Object.entries(XIIQC_ENDPOINT_SCHEMA)
    .filter(([_, config]) => config.category === category)
    .map(([endpoint, config]) => ({ endpoint, ...config }));
};
