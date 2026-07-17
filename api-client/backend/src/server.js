import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import https from 'https';
import axios from 'axios';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  console.error('❌ ANTHROPIC_API_KEY is not set in .env');
  process.exit(1);
}

// In-Memory Storage
const storage = {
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

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

// API Token validation - handle BEFORE JSON parser
app.post('/api/auth/apitoken/:validate', express.text(), async (req, res) => {
  const token = req.body;
  console.log('🔐 Validating API token...');

  try {
    // Validate token with XIQ API
    const validateUrl = 'https://api.extremecloudiq.com/auth/apitoken/:validate';
    const response = await axios.post(validateUrl, token, {
      headers: {
        'Content-Type': 'text/plain'
      },
      validateStatus: () => true
    });

    console.log(`✅ Token validation response: ${response.status}`);

    if (response.status === 200) {
      res.json({ valid: true, access_token: token });
    } else {
      res.status(response.status).json({
        error: 'Invalid token',
        details: response.data
      });
    }
  } catch (error) {
    console.error('❌ Token validation error:', error.message);
    res.status(500).json({ error: 'Token validation failed', message: error.message });
  }
});

// JSON parser middleware - for all other routes
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ExtremeIQ-Controller Token Acquisition (Backend Proxy to avoid CORS)
app.post('/api/xiqc-token', async (req, res) => {
  const { ipAddress, username, password } = req.body;

  if (!ipAddress || !username || !password) {
    return res.status(400).json({
      error: 'Missing required fields',
      message: 'ipAddress, username, and password are required'
    });
  }

  try {
    const url = `https://${ipAddress}/management/v1/oauth2/token`;

    console.log(`🔐 Requesting token from XIQ-C at ${ipAddress}...`);

    const response = await axios.post(
      url,
      {
        grantType: 'password',
        userId: username,
        password: password,
        scope: 'read'
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        httpsAgent: new https.Agent({
          rejectUnauthorized: false // Self-signed certificate support
        })
      }
    );

    console.log(`✅ Token obtained successfully from XIQ-C`);
    res.json(response.data);
  } catch (error) {
    console.error('❌ XIQ-C Token error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error || 'Failed to obtain token',
      message: error.response?.data?.error_description || error.message
    });
  }
});

const getToolDefinitions = (platform = 'ExtremePlatformONE') => {
  // XIQ Tools
  const xiiqTools = [
    {
      name: 'get_devices',
      description: 'Get list of all managed devices/APs',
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
      description: 'Get list of connected clients',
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
      name: 'create_policy',
      description: 'Create a new network policy',
      input_schema: {
        type: 'object',
        properties: {
          policy_name: { type: 'string', description: 'Name of the policy' },
          description: { type: 'string', description: 'Policy description' },
          type: { type: 'string', description: 'Policy type' }
        },
        required: ['policy_name']
      }
    },
    {
      name: 'update_policy',
      description: 'Update an existing network policy',
      input_schema: {
        type: 'object',
        properties: {
          policy_id: { type: 'string', description: 'ID of the policy to update' },
          policy_name: { type: 'string', description: 'New policy name' },
          description: { type: 'string', description: 'New policy description' }
        },
        required: ['policy_id']
      }
    },
    {
      name: 'create_ssid',
      description: 'Create a new SSID/wireless network',
      input_schema: {
        type: 'object',
        properties: {
          ssid_name: { type: 'string', description: 'Name of the SSID' },
          security: { type: 'string', description: 'Security type (WPA2, Open, etc)' }
        },
        required: ['ssid_name']
      }
    },
    {
      name: 'update_device',
      description: 'Update device configuration',
      input_schema: {
        type: 'object',
        properties: {
          device_id: { type: 'string', description: 'ID of the device' },
          device_name: { type: 'string', description: 'New device name' },
          configuration: { type: 'object', description: 'Device configuration settings' }
        },
        required: ['device_id']
      }
    }
  ];

  // XIQ-C Tools
  const xiiqcTools = [
    {
      name: 'get_aps',
      description: 'Get list of all access points (APs)',
      input_schema: {
        type: 'object',
        properties: {
          brief: { type: 'boolean', description: 'Include brief AP information (default true)' },
          limit: { type: 'number', description: 'Number of results (default 20)' }
        },
        required: []
      }
    },
    {
      name: 'get_stations',
      description: 'Get list of all connected stations/clients',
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
      name: 'get_policies',
      description: 'Get all network policies',
      input_schema: {
        type: 'object',
        properties: {
          page: { type: 'number', description: 'Page number (default 1)' },
          limit: { type: 'number', description: 'Results per page (default 10)' }
        },
        required: []
      }
    },
    {
      name: 'get_services',
      description: 'Get all services/SSIDs',
      input_schema: {
        type: 'object',
        properties: {
          limit: { type: 'number', description: 'Number of results (default 20)' }
        },
        required: []
      }
    },
    {
      name: 'get_events',
      description: 'Get controller event logs and alerts',
      input_schema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Query string to filter events' },
          limit: { type: 'number', description: 'Number of results (default 20)' }
        },
        required: []
      }
    },
    {
      name: 'create_policy',
      description: 'Create a new network policy',
      input_schema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Policy name' },
          description: { type: 'string', description: 'Policy description' },
          type: { type: 'string', description: 'Policy type' }
        },
        required: ['name']
      }
    },
    {
      name: 'reboot_aps',
      description: 'Reboot one or more access points',
      input_schema: {
        type: 'object',
        properties: {
          serial_numbers: { type: 'array', description: 'List of AP serial numbers to reboot' }
        },
        required: ['serial_numbers']
      }
    },
    {
      name: 'get_license_info',
      description: 'Get controller license and system information',
      input_schema: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  ];

  // Return tools based on platform
  if (platform === 'ExtremeIQ-Controller') {
    return xiiqcTools;
  }
  return xiiqTools;
};

const executeMockTool = async (toolName, _toolInput, token, platform = 'ExtremePlatformONE', controllerIp = null) => {
  console.log(`🔧 [${platform}] Executing tool: ${toolName}`);

  // Determine base URL based on platform
  let baseUrl;
  if (platform === 'ExtremeIQ-Controller' && controllerIp) {
    const ipWithoutPort = controllerIp.split(':')[0];
    baseUrl = `https://${ipWithoutPort}:5825/management/v1`;
    console.log(`🏢 Using XIQ-Controller: ${baseUrl}`);
  } else {
    baseUrl = 'https://api.extremecloudiq.com';
    console.log(`☁️  Using ExtremePlatformONE: ${baseUrl}`);
  }

  const httpsAgent = new https.Agent({ rejectUnauthorized: false });

  switch (toolName) {
    case 'get_devices':
      try {
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/aps` : `${baseUrl}/devices`;
        const devRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return devRes.data;
      } catch (error) {
        console.error('Failed to get devices:', error.message);
        return { error: error.message };
      }

    case 'get_clients':
      try {
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/stations` : `${baseUrl}/clients/active`;
        const clRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return clRes.data;
      } catch (error) {
        console.error('Failed to get clients:', error.message);
        return { error: error.message };
      }

    case 'get_network_policies':
      try {
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/policies` : `${baseUrl}/network-policies`;
        const polRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return polRes.data;
      } catch (error) {
        console.error('Failed to get policies:', error.message);
        return { error: error.message };
      }

    case 'get_ssids':
      try {
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/services` : `${baseUrl}/ssids`;
        const ssidRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return ssidRes.data;
      } catch (error) {
        console.error('Failed to get SSIDs:', error.message);
        return { error: error.message };
      }

    case 'get_alerts':
      try {
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/events` : `${baseUrl}/alerts`;
        const alertRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return alertRes.data;
      } catch (error) {
        console.error('Failed to get alerts:', error.message);
        return { error: error.message };
      }

    case 'create_policy':
      try {
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/policies` : `${baseUrl}/network-policies`;
        const response = await axios.post(url, {
          name: _toolInput.name || _toolInput.policy_name || 'New Policy',
          description: _toolInput.description || '',
          type: _toolInput.type || 'NETWORK_ACCESS_AND_SWITCHING_AND_BR'
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          httpsAgent
        });
        console.log(`✅ New policy created on ${platform}: ${response.data.name || response.data.id}`);
        return response.data;
      } catch (error) {
        console.error(`❌ Failed to create policy:`, error.message);
        return { error: error.message };
      }

    case 'update_policy':
      try {
        const policyId = _toolInput.policy_id || _toolInput.id;
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/policies/${policyId}` : `${baseUrl}/network-policies/${policyId}`;
        const response = await axios.put(url, {
          name: _toolInput.name,
          description: _toolInput.description,
          type: _toolInput.type
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          httpsAgent
        });
        console.log(`✅ Policy updated on ${platform}: ${policyId}`);
        return response.data;
      } catch (error) {
        console.error(`❌ Failed to update policy:`, error.message);
        return { error: error.message };
      }

    case 'create_ssid':
      try {
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/services` : `${baseUrl}/ssids`;
        const response = await axios.post(url, {
          name: _toolInput.ssid_name || _toolInput.name,
          security: _toolInput.security || 'WPA2'
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          httpsAgent
        });
        console.log(`✅ SSID created on ${platform}: ${response.data.name || _toolInput.ssid_name}`);
        return response.data;
      } catch (error) {
        console.error(`❌ Failed to create SSID:`, error.message);
        return { error: error.message };
      }

    case 'update_device':
      try {
        const deviceId = _toolInput.device_id;
        const url = platform === 'ExtremeIQ-Controller' ? `${baseUrl}/aps/${deviceId}` : `${baseUrl}/devices/${deviceId}`;
        const response = await axios.put(url, {
          device_name: _toolInput.device_name,
          configuration: _toolInput.configuration
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          httpsAgent
        });
        console.log(`✅ Device updated on ${platform}: ${deviceId}`);
        return response.data;
      } catch (error) {
        console.error(`❌ Failed to update device:`, error.message);
        return { error: error.message };
      }

    case 'get_aps':
      try {
        const url = `${baseUrl}/aps`;
        const apsRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return apsRes.data;
      } catch (error) {
        console.error('Failed to get APs:', error.message);
        return { error: error.message };
      }

    case 'get_stations':
      try {
        const url = `${baseUrl}/stations`;
        const stationsRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return stationsRes.data;
      } catch (error) {
        console.error('Failed to get stations:', error.message);
        return { error: error.message };
      }

    case 'get_policies':
      try {
        const url = `${baseUrl}/policies`;
        const policiesRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return policiesRes.data;
      } catch (error) {
        console.error('Failed to get policies:', error.message);
        return { error: error.message };
      }

    case 'get_services':
      try {
        const url = `${baseUrl}/services`;
        const servicesRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return servicesRes.data;
      } catch (error) {
        console.error('Failed to get services:', error.message);
        return { error: error.message };
      }

    case 'get_events':
      try {
        const url = `${baseUrl}/events`;
        const eventsRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return eventsRes.data;
      } catch (error) {
        console.error('Failed to get events:', error.message);
        return { error: error.message };
      }

    case 'reboot_aps':
      try {
        const url = `${baseUrl}/aps/reboot`;
        const response = await axios.post(url, {
          serial_numbers: _toolInput.serial_numbers || []
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          httpsAgent
        });
        console.log(`✅ APs rebooted: ${_toolInput.serial_numbers?.join(', ')}`);
        return response.data;
      } catch (error) {
        console.error('Failed to reboot APs:', error.message);
        return { error: error.message };
      }

    case 'get_license_info':
      try {
        const url = `${baseUrl}/license`;
        const licenseRes = await axios.get(url, {
          headers: { 'Authorization': `Bearer ${token}` },
          httpsAgent
        });
        return licenseRes.data;
      } catch (error) {
        console.error('Failed to get license info:', error.message);
        return { error: error.message };
      }

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
};

// Chat endpoint - MUST be before catch-all /api/* route
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Extract platform and controller info from headers
    const platform = req.headers['x-platform'] || 'ExtremePlatformONE';
    const controllerIp = req.headers['x-controller-ip'];

    // Extract authorization token
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '') || process.env.XIQ_API_TOKEN;

    console.log('📨 Received chat request on [' + platform + '] with', messages.length, 'messages');
    console.log('🔐 Using token:', token ? 'provided' : 'from env');

    const platformName = platform === 'ExtremeIQ-Controller' ? 'ExtremeCloud IQ Controller' : 'ExtremeCloud IQ Platform';
    const systemPrompt = `You are an expert ${platformName} system administrator assistant.
Your job is to help users manage their network infrastructure by:
1. Answering questions about devices, clients, policies, alerts, and SSIDs
2. Using the available tools to fetch real-time data
3. Providing clear, formatted responses with tables or summaries when appropriate
4. Explaining what actions were taken and their results

IMPORTANT: For displaying lists or tables of data, use this JSON format wrapped in <table_data> tags:

<table_data>
{
  "title": "Device List",
  "headers": ["ID", "Name", "Status"],
  "rows": [
    ["1", "Device 1", "online"],
    ["2", "Device 2", "offline"]
  ]
}
</table_data>

Then add explanations and summaries AFTER the table data.

CRITICAL FORMATTING RULES FOR BULLET POINTS:
- EVERY BULLET POINT MUST BE ON A COMPLETELY SEPARATE LINE
- NEVER EVER PUT TWO BULLET POINTS ON THE SAME LINE
- NEVER USE COMMAS TO SEPARATE BULLET POINTS (e.g., "• Item 1, • Item 2" is WRONG)
- ALWAYS ADD A LINE BREAK AFTER EACH BULLET POINT
- EACH BULLET POINT GETS ITS OWN COMPLETE LINE BY ITSELF

WRONG format (DO NOT DO THIS):
• Total clients: 4 • Connection status: Normal • Type: Wired

CORRECT format (DO THIS):
• Total clients: 4
• Connection status: Normal
• Type: Wired

Rules:
- ALWAYS use <table_data>...</table_data> for any list/table of data
- Keep headers concise but clear
- Each row should be an array of strings
- Add commentary and analysis after the table, not before
- Format all summaries and status information with ONE BULLET PER LINE
- All list items must be on separate lines with proper line breaks

Always be helpful, professional, and provide context for your responses.`;

    // Call Claude API
    const requestBody = JSON.stringify({
      model: 'claude-opus-4-1',
      max_tokens: 4096,
      system: systemPrompt,
      tools: getToolDefinitions(platform),
      messages: messages.map(msg => ({
        role: msg.role,
        content: typeof msg.content === 'string' ? msg.content : JSON.parse(msg.content)
      }))
    });

    const response = await callClaudeAPI(requestBody);
    const data = JSON.parse(response);

    console.log('✅ First Claude response received');

    // Handle tool use with loop for multiple tool calls
    let currentMessages = messages.map(msg => ({
      role: msg.role,
      content: typeof msg.content === 'string' ? msg.content : JSON.parse(msg.content)
    }));
    let currentContent = data.content;
    let currentData = data;
    let toolCallCount = 0;
    const MAX_TOOL_CALLS = 3;

    while (true) {
      const toolUseBlocks = currentContent.filter(block => block.type === 'tool_use');

      if (toolUseBlocks.length === 0) {
        // No more tool calls, get the text response
        break;
      }

      if (toolCallCount >= MAX_TOOL_CALLS) {
        console.warn('⚠️ Max tool calls reached, stopping');
        break;
      }

      toolCallCount++;
      console.log(`🔨 Processing tool call ${toolCallCount}/${MAX_TOOL_CALLS}`);

      const toolResults = [];
      for (const toolUse of toolUseBlocks) {
        const toolResult = await executeMockTool(toolUse.name, toolUse.input, token, platform, controllerIp);
        toolResults.push({
          type: 'tool_result',
          tool_use_id: toolUse.id,
          content: JSON.stringify(toolResult)
        });
      }

      // Add assistant response and tool results to message history
      currentMessages.push({
        role: 'assistant',
        content: currentContent
      });
      currentMessages.push({
        role: 'user',
        content: toolResults
      });

      // Get next Claude response
      const nextRequestBody = JSON.stringify({
        model: 'claude-opus-4-1',
        max_tokens: 4096,
        system: systemPrompt,
        tools: getToolDefinitions(platform),
        messages: currentMessages
      });

      const nextResponse = await callClaudeAPI(nextRequestBody);
      currentData = JSON.parse(nextResponse);
      currentContent = currentData.content;

      console.log('✅ Claude response received');
      console.log('📦 Response content blocks:', currentContent.map(b => ({ type: b.type, length: b.type === 'text' ? b.text.length : 'N/A' })));
    }

    // Extract final text response
    const finalTextContent = currentContent
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n');

    if (!finalTextContent || finalTextContent.trim() === '') {
      console.warn('⚠️ Empty text response from Claude');
      return res.json({ response: 'Unable to generate a response. Please try rephrasing your question.' });
    }

    return res.json({ response: finalTextContent });

    // No tool use, just return text response
    const textContent = data.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n');

    if (!textContent || textContent.trim() === '') {
      console.warn('⚠️ Empty response from Claude');
      return res.json({ response: 'Unable to generate a response. Please try again with a different question.' });
    }

    return res.json({ response: textContent });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({
      error: error.message || 'Failed to process chat',
      details: error.toString()
    });
  }
});

// API Proxy - Forward all requests to real API based on platform
app.all('/api/*', async (req, res) => {
  // Extract platform info from headers
  const platform = req.headers['x-platform'] || 'ExtremePlatformONE';
  const controllerIp = req.headers['x-controller-ip'];

  // Determine base URL based on platform
  let baseUrl;
  let token;

  if (platform === 'ExtremeIQ-Controller' && controllerIp) {
    // Remove port from IP if it already has one, then add 5825
    const ipWithoutPort = controllerIp.split(':')[0];
    baseUrl = `https://${ipWithoutPort}:5825/management/v1`;
    // XIQ-C uses different token handling - will be provided in Authorization header
    token = req.headers.authorization?.replace('Bearer ', '') || process.env.XIQ_C_API_TOKEN;
    console.log(`🏢 XIQ-Controller Mode: ${baseUrl}`);
  } else {
    baseUrl = 'https://api.extremecloudiq.com';
    token = process.env.XIQ_API_TOKEN || '';
    console.log(`☁️  ExtremePlatformONE Mode: ${baseUrl}`);
  }

  const realApiUrl = baseUrl + req.path.replace('/api', '');

  console.log(`🔄 Proxying [${platform}]: ${req.method} ${req.path} → ${realApiUrl}`);

  try {
    const config = {
      method: req.method,
      url: realApiUrl,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      params: req.query,
      data: req.body,
      timeout: 30000,
      validateStatus: () => true, // Accept all status codes
      httpsAgent: new https.Agent({ rejectUnauthorized: false }) // For self-signed certs on XIQ-C
    };

    const response = await axios(config);

    console.log(`✅ Response: ${response.status}`);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error(`❌ Error proxying request:`, error.message);
    res.status(500).json({
      error: 'Proxy error',
      message: error.message,
      originalUrl: realApiUrl,
      platform: platform
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Helper function to call Claude API
function callClaudeAPI(requestBody) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.anthropic.com',
      port: 443,
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Length': Buffer.byteLength(requestBody)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(data);
        } else {
          reject(new Error(`Claude API error: ${res.statusCode} - ${data}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(requestBody);
    req.end();
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 XIQ API Proxy Server running on http://localhost:${PORT}`);
  console.log(`📡 CORS enabled for http://localhost:5173`);
  console.log(`🤖 Claude API Key: ${ANTHROPIC_API_KEY?.substring(0, 20)}...`);
  console.log(`\n✅ Ready to proxy Claude API requests!\n`);
});
