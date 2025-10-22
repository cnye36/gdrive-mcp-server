import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleDriveClient } from './google-drive-client.js';
import { GoogleDriveMCPServer } from './mcp-server.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Initialize Google Drive client
const driveClient = new GoogleDriveClient(
  process.env.GOOGLE_CLIENT_ID!,
  process.env.GOOGLE_CLIENT_SECRET!,
  process.env.GOOGLE_REDIRECT_URI!,
  '.tokens.json'
);

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    authenticated: driveClient.isAuthenticated(),
    timestamp: new Date().toISOString(),
  });
});

// OAuth endpoints
app.get('/oauth/url', (req: Request, res: Response) => {
  const authUrl = driveClient.getAuthUrl();
  res.json({ authUrl });
});

app.get('/oauth/callback', async (req: Request, res: Response) => {
  const { code } = req.query;

  if (!code || typeof code !== 'string') {
    return res.status(400).send('Missing authorization code');
  }

  try {
    await driveClient.setCredentialsFromCode(code);
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Authentication Successful</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            .container {
              background: white;
              padding: 40px;
              border-radius: 10px;
              box-shadow: 0 10px 40px rgba(0,0,0,0.1);
              text-align: center;
            }
            h1 {
              color: #333;
              margin-bottom: 20px;
            }
            p {
              color: #666;
              margin-bottom: 30px;
            }
            .success {
              color: #10b981;
              font-size: 60px;
              margin-bottom: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success">✓</div>
            <h1>Authentication Successful!</h1>
            <p>Your Google Drive has been connected.</p>
            <p>You can now close this window and start using the MCP server.</p>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error during OAuth callback:', error);
    res.status(500).send('Authentication failed');
  }
});

// MCP tool execution endpoint
app.post('/mcp/execute', async (req: Request, res: Response) => {
  if (!driveClient.isAuthenticated()) {
    return res.status(401).json({
      error: 'Not authenticated. Please complete OAuth flow first.',
    });
  }

  const { tool, arguments: args } = req.body;

  if (!tool) {
    return res.status(400).json({ error: 'Tool name is required' });
  }

  try {
    const mcpServer = new GoogleDriveMCPServer(driveClient);
    
    // Execute the tool through the MCP server's internal handler
    const result = await (mcpServer as any)[tool](args || {});
    
    res.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    res.status(500).json({ error: errorMessage });
  }
});

// List available tools
app.get('/mcp/tools', (req: Request, res: Response) => {
  const tools = [
    'list_files',
    'get_file',
    'download_file',
    'search_files',
    'create_file',
    'update_file',
    'delete_file',
    'create_folder',
    'copy_file',
    'move_file',
    'share_file',
    'get_permissions',
  ];

  res.json({ tools });
});

// Start server
app.listen(port, () => {
  console.log(`Google Drive MCP HTTP Server running on port ${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
  
  if (!driveClient.isAuthenticated()) {
    console.log('\n⚠️  NOT AUTHENTICATED');
    console.log('To authenticate, visit: http://localhost:' + port + '/oauth/url');
    console.log('This will give you an authorization URL to complete OAuth flow.\n');
  } else {
    console.log('\n✓ Authenticated and ready to use!\n');
  }
});

// Initialize MCP server for stdio mode (if needed)
if (process.env.MCP_STDIO_MODE === 'true') {
  const mcpServer = new GoogleDriveMCPServer(driveClient);
  mcpServer.run().catch(console.error);
}
