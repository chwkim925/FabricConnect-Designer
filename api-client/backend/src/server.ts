import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Anthropic from '@anthropic-ai/sdk';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!ANTHROPIC_API_KEY) {
  console.error('❌ ANTHROPIC_API_KEY is not set in .env');
  process.exit(1);
}

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: ANTHROPIC_API_KEY
});

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
}

const getToolDefinitions = (): ToolDefinition[] => {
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
    }
  ];
};

// Mock data responses (same as frontend)
const executeMockTool = (toolName: string, _toolInput: Record<string, any>): any => {
  console.log(`🔧 Executing mock tool: ${toolName}`);

  switch (toolName) {
    case 'get_devices':
      return {
        data: [
          { id: '1', name: 'Device 1', status: 'online', mac_address: '00:11:22:33:44:55', model: 'AP640' },
          { id: '2', name: 'Device 2', status: 'offline', mac_address: '00:11:22:33:44:66', model: 'AP630' },
          { id: '3', name: 'Device 3', status: 'online', mac_address: '00:11:22:33:44:77', model: 'AP640' }
        ],
        pagination: { total: 3, limit: 20, offset: 0 }
      };

    case 'get_clients':
      return {
        data: [
          { id: '1', mac_address: 'AA:BB:CC:DD:EE:01', device_type: 'Laptop', signal_strength: -45, status: 'connected' },
          { id: '2', mac_address: 'AA:BB:CC:DD:EE:02', device_type: 'Mobile', signal_strength: -60, status: 'connected' },
          { id: '3', mac_address: 'AA:BB:CC:DD:EE:03', device_type: 'Tablet', signal_strength: -50, status: 'connected' }
        ],
        pagination: { total: 3, limit: 20, offset: 0 }
      };

    case 'get_network_policies':
      return {
        data: [
          { id: '1', policy_name: 'Corporate Network', description: 'Main office network' },
          { id: '2', policy_name: 'Guest Network', description: 'Guest access policy' }
        ],
        pagination: { total: 2, limit: 20, offset: 0 }
      };

    case 'get_ssids':
      return {
        data: [
          { id: '1', name: 'Corporate-5G', security: 'WPA2', clients: 45 },
          { id: '2', name: 'Guest-2G', security: 'Open', clients: 12 }
        ],
        pagination: { total: 2, limit: 20, offset: 0 }
      };

    case 'get_alerts':
      return {
        data: [
          { id: '1', severity: 'warning', message: 'High CPU usage detected', timestamp: new Date().toISOString() },
          { id: '2', severity: 'info', message: 'Device backup completed', timestamp: new Date().toISOString() }
        ],
        pagination: { total: 2, limit: 20, offset: 0 }
      };

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
};

// Chat endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    console.log('📨 Received chat request with', messages.length, 'messages');

    const systemPrompt = `You are an expert Extreme Cloud IQ system administrator assistant.
Your job is to help users manage their network infrastructure by:
1. Answering questions about devices, clients, policies, alerts, and SSIDs
2. Using the available tools to fetch real-time data
3. Providing clear, formatted responses with tables or summaries when appropriate
4. Explaining what actions were taken and their results

Always be helpful, professional, and provide context for your responses.
When showing data, format it in a clear and readable way using markdown tables when appropriate.`;

    // First API call to Claude
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      system: systemPrompt,
      tools: getToolDefinitions(),
      messages: messages.map((msg: any) => ({
        role: msg.role,
        content: typeof msg.content === 'string' ? msg.content : JSON.parse(msg.content)
      }))
    });

    console.log('✅ First Claude response received');

    // Handle tool use
    const toolUseBlocks = response.content.filter((block: any) => block.type === 'tool_use');

    if (toolUseBlocks.length > 0) {
      console.log(`🔨 Processing ${toolUseBlocks.length} tool call(s)`);

      // Execute tools and collect results
      const toolResults: any[] = [];

      for (const toolUse of toolUseBlocks) {
        const toolResult = executeMockTool(toolUse.name, toolUse.input);
        toolResults.push({
          type: 'tool_result',
          tool_use_id: toolUse.id,
          content: JSON.stringify(toolResult)
        });
      }

      // Second API call with tool results
      const finalResponse = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        system: systemPrompt,
        tools: getToolDefinitions(),
        messages: [
          ...messages.map((msg: any) => ({
            role: msg.role,
            content: typeof msg.content === 'string' ? msg.content : JSON.parse(msg.content)
          })),
          {
            role: 'assistant',
            content: response.content
          },
          {
            role: 'user',
            content: toolResults
          }
        ]
      });

      console.log('✅ Final Claude response received');

      // Extract text from final response
      const textContent = finalResponse.content
        .filter((block: any) => block.type === 'text')
        .map((block: any) => block.text)
        .join('\n');

      return res.json({ response: textContent });
    }

    // No tool use, just return text response
    const textContent = response.content
      .filter((block: any) => block.type === 'text')
      .map((block: any) => block.text)
      .join('\n');

    return res.json({ response: textContent });
  } catch (error: any) {
    console.error('❌ Error:', error);
    res.status(500).json({
      error: error.message || 'Failed to process chat',
      details: error.toString()
    });
  }
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 XIQ API Proxy Server running on http://localhost:${PORT}`);
  console.log(`📡 CORS enabled for http://localhost:5173`);
  console.log(`🤖 Claude API Key: ${ANTHROPIC_API_KEY?.substring(0, 20)}...`);
  console.log(`\n✅ Ready to proxy Claude API requests!\n`);
});
