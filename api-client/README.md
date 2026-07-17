# Extreme Cloud IQ Interactive API Client

A modern, interactive web-based client for managing Extreme Cloud IQ equipment via REST API without writing code.

## Features

- 🔐 **JWT Authentication** - Login with credentials or API token
- 🔍 **Dynamic Endpoint Browser** - Browse all 25+ API endpoints organized by category
- 📝 **Request Builder** - Dynamically generate forms for API requests based on endpoint schema
- 📊 **Response Viewer** - Beautiful, formatted JSON response display with copy/export options
- 📜 **Command History** - Keep track of all your API calls and replay them
- 🔄 **Auto Token Refresh** - Automatic JWT token refresh before expiration
- 📱 **Responsive Design** - Works on desktop and mobile devices

## Technology Stack

- **Frontend**: React 18, TypeScript, Material-UI
- **State Management**: Redux Toolkit, Redux Persist
- **HTTP Client**: Axios with interceptors
- **Build Tool**: Vite
- **Styling**: Material-UI (MUI)

## Project Structure

```
src/
├── components/          # React components
│   ├── Auth/           # Login form
│   ├── RequestPanel/   # Request builder
│   ├── ResponsePanel/  # Response display
│   ├── Sidebar/        # Navigation sidebar
│   ├── History/        # Command history
│   └── Common/         # Shared components
├── pages/              # Page components
├── store/              # Redux store configuration
├── api/                # API client setup
├── services/           # API service layer
├── types/              # TypeScript type definitions
├── constants/          # API endpoint schema
├── utils/              # Helper utilities
└── hooks/              # Custom React hooks
```

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

```bash
cd api-client
npm install
```

### Running Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## Usage

1. **Login**: Enter your Extreme Cloud IQ credentials or API token
2. **Select Endpoint**: Choose from 7 categories of endpoints in the left sidebar
3. **Fill Parameters**: The request builder auto-generates forms based on endpoint parameters
4. **Send Request**: Click "Send Request" to execute the API call
5. **View Response**: See formatted JSON response, headers, and metadata
6. **Check History**: Review previous requests in the command history panel
7. **Export**: Copy responses or download as JSON files

## API Endpoints Supported

The client supports all major Extreme Cloud IQ API endpoints:

- **Device Management** (8 endpoints) - List, get, onboard, delete, reboot devices
- **Network Policy** (5 endpoints) - Manage network policies and SSIDs
- **SSID Configuration** (3 endpoints) - Configure authentication and passwords
- **Client Management** (3 endpoints) - List and manage connected clients
- **Alerts & Reporting** (5 endpoints) - Manage alerts and alert policies
- **Authentication** (3 endpoints) - Login and token management
- **Infrastructure** (4 endpoints) - VLAN and user profile management

Total: 25+ endpoints

## Configuration

### API Base URL

By default, the client connects to `https://api.extremecloudiq.com`. To change this, edit `src/api/apiClient.ts`:

```typescript
const API_BASE_URL = 'https://your-api-url.com';
```

## Authentication

The client supports two authentication methods:

1. **Username/Password Login**
   - Standard login flow
   - Provides refresh token for auto-renewal

2. **API Token**
   - Use long-lived API tokens
   - Useful for automation and integrations

## Development

### Creating Custom Endpoints

To add new API endpoints, update `src/constants/apiSchema.ts`:

```typescript
'POST /xiq/v1/new-endpoint': {
  method: 'POST',
  category: 'Your Category',
  description: 'Description of what this endpoint does',
  parameters: {
    param_name: {
      type: 'string',
      required: true,
      description: 'Parameter description'
    }
  }
}
```

### Redux Store

The app uses Redux for state management:

- **Auth Slice** - User authentication and tokens
- **Request Slice** - Current request/response state
- **History Slice** - Command history

Access state in components:

```typescript
const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
const response = useSelector((state: RootState) => state.request.currentResponse);
```

## Deployment

### Vercel/Netlify

```bash
npm run build
# Deploy the `dist` folder
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

## Security Considerations

- JWT tokens are stored in localStorage (accessible to JavaScript)
- API credentials are never logged or exposed
- Auto-logout after 30 minutes of inactivity
- CORS handled via API gateway (optional)
- Input validation on all form fields

## Roadmap

- [ ] Dark mode support
- [ ] Advanced filtering and search
- [ ] Request/response caching
- [ ] Custom request templating
- [ ] Export history as PDF
- [ ] WebSocket support for real-time updates
- [ ] Plugin system for custom endpoints

## Troubleshooting

### CORS Errors
If you see CORS errors, you may need to deploy a backend API gateway. See the implementation plan for details.

### Token Expiration
The client automatically refreshes tokens before they expire. If you see a 401 error, try logging in again.

### Lost History
Command history is stored in localStorage. Clearing browser data will reset it. Consider using the backend gateway for persistent storage.

## Contributing

Contributions are welcome! Please follow the existing code style and submit pull requests.

## License

MIT

## Support

For issues or questions, please open a GitHub issue or contact the development team.
