# Architecture Documentation

## System Overview

The Google Drive MCP Server is a three-layer architecture that bridges MCP clients (like Claude) with the Google Drive API through OAuth-authenticated HTTP endpoints.

## Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        MCP Client                            │
│                    (Claude, VS Code, etc.)                   │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ HTTP/JSON
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                   Express HTTP Server                        │
│                      (src/index.ts)                          │
│                                                              │
│  ┌─────────────────┐  ┌──────────────┐  ┌────────────────┐ │
│  │  OAuth Routes   │  │  Health      │  │  MCP Executor  │ │
│  │  /oauth/url     │  │  /health     │  │  /mcp/execute  │ │
│  │  /oauth/callback│  │              │  │  /mcp/tools    │ │
│  └─────────────────┘  └──────────────┘  └────────────────┘ │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                   MCP Server Layer                           │
│                  (src/mcp-server.ts)                         │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Tool Request Handler                    │   │
│  │                                                      │   │
│  │  • list_files      • create_file   • copy_file      │   │
│  │  • get_file        • update_file   • move_file      │   │
│  │  • download_file   • delete_file   • share_file     │   │
│  │  • search_files    • create_folder • get_permissions│   │
│  └──────────────────────────┬──────────────────────────┘   │
└─────────────────────────────┼───────────────────────────────┘
                              │
                              │
┌─────────────────────────────▼─────────────────────────────────┐
│              Google Drive Client Layer                         │
│           (src/google-drive-client.ts)                         │
│                                                                │
│  ┌────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │ OAuth2 Client  │  │  Token Manager   │  │  Drive API   │  │
│  │                │  │                  │  │  Wrapper     │  │
│  │ • getAuthUrl() │  │ • loadTokens()   │  │              │  │
│  │ • setCredentials│  │ • saveTokens()   │  │ • files.*    │  │
│  │                │  │ • isAuthenticated│  │ • permissions│  │
│  └────────────────┘  └──────────────────┘  └──────────────┘  │
└────────────────────────────┬──────────────────────────────────┘
                             │
                             │ HTTPS
                             │
┌────────────────────────────▼──────────────────────────────────┐
│                    Google Drive API                            │
│                   (googleapis.com)                             │
└────────────────────────────────────────────────────────────────┘
```

## Authentication Flow

```
┌──────┐                                                    ┌──────────┐
│Client│                                                    │  Google  │
└───┬──┘                                                    └────┬─────┘
    │                                                            │
    │ 1. GET /oauth/url                                         │
    ├──────────────────────►                                    │
    │                       ┌──────────────┐                    │
    │ 2. authUrl           │ Express      │                    │
    │◄──────────────────────│ Server       │                    │
    │                       └──────────────┘                    │
    │                                                            │
    │ 3. Open authUrl in browser                                │
    ├───────────────────────────────────────────────────────────►
    │                                                            │
    │                       4. User authorizes app               │
    │                                                            │
    │ 5. Redirect to /oauth/callback?code=...                   │
    │◄───────────────────────────────────────────────────────────┤
    │                                                            │
    │                       ┌──────────────┐                    │
    │ 6. Exchange code     │ Server gets   │ 7. Exchange code   │
    │       for tokens     │ callback      ├───────────────────►│
    │                       └──────────────┘                    │
    │                                                            │
    │                                            8. Return tokens│
    │                       ┌──────────────┐◄───────────────────┤
    │                       │ Save tokens  │                    │
    │                       │ to .tokens.  │                    │
    │ 9. Success page      │ json         │                    │
    │◄──────────────────────└──────────────┘                    │
    │                                                            │
    │ 10. Subsequent API calls use saved tokens                 │
    ├──────────────────────►┌──────────────┐                    │
    │                       │ Load tokens  │                    │
    │                       │ from file    │                    │
    │                       └──────────────┘                    │
```

## Data Flow

### Example: Creating a File

```
Client Request
    │
    │ POST /mcp/execute
    │ {
    │   "tool": "create_file",
    │   "arguments": {
    │     "name": "test.txt",
    │     "content": "Hello",
    │     "mimeType": "text/plain"
    │   }
    │ }
    ▼
Express Server (index.ts)
    │
    │ 1. Validate authentication
    │ 2. Parse request
    │ 3. Route to MCP executor
    ▼
MCP Server (mcp-server.ts)
    │
    │ 1. Validate tool name
    │ 2. Validate arguments
    │ 3. Call createFile handler
    ▼
Google Drive Client (google-drive-client.ts)
    │
    │ 1. Prepare file metadata
    │ 2. Prepare file content
    │ 3. Call Drive API
    ▼
Google Drive API
    │
    │ 1. Create file
    │ 2. Return file metadata
    ▼
Response Flow (bubbles back up)
    │
    │ Drive API Response
    │   ↓
    │ Google Drive Client
    │   ↓
    │ MCP Server (format response)
    │   ↓
    │ Express Server (send HTTP response)
    │   ↓
    │ Client receives:
    │ {
    │   "content": [{
    │     "type": "text",
    │     "text": "File created: { id: '...', name: 'test.txt', ... }"
    │   }]
    │ }
```

## Token Management

```
┌─────────────────────────────────────────────┐
│         Token Lifecycle                      │
└─────────────────────────────────────────────┘

Initial State:
  .tokens.json does not exist
      │
      │ User completes OAuth flow
      ▼
  OAuth callback receives code
      │
      │ Exchange code for tokens
      ▼
  Receive:
    • access_token (expires in 1 hour)
    • refresh_token (long-lived)
      │
      │ Save to .tokens.json
      ▼
  Server uses access_token for API calls
      │
      │ access_token expires
      ▼
  OAuth2 client automatically:
    • Uses refresh_token
    • Gets new access_token
    • Updates .tokens.json
      │
      ▼
  Continue making API calls
```

## Docker Architecture

```
┌─────────────────────────────────────────────────┐
│           Docker Host                            │
│                                                  │
│  ┌────────────────────────────────────────────┐ │
│  │   google-drive-mcp container                │ │
│  │                                             │ │
│  │  ┌──────────────────────────────────────┐  │ │
│  │  │   Node.js Application                │  │ │
│  │  │   • Express Server                   │  │ │
│  │  │   • MCP Server                       │  │ │
│  │  │   • Google Drive Client              │  │ │
│  │  └──────────────────────────────────────┘  │ │
│  │                                             │ │
│  │  ┌──────────────────────────────────────┐  │ │
│  │  │   Volumes                            │  │ │
│  │  │   • .tokens.json (persisted)         │  │ │
│  │  └──────────────────────────────────────┘  │ │
│  │                                             │ │
│  │  Port Mapping:                              │ │
│  │  3000 (container) → 3000 (host)            │ │
│  └─────────────────────────────────────────────┘ │
│                                                  │
│  ┌────────────────────────────────────────────┐ │
│  │   mcp-network (bridge)                      │ │
│  └────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

## Error Handling

```
┌─────────────────────────────────────────┐
│        Error Handling Flow               │
└─────────────────────────────────────────┘

Request
  │
  ▼
Try Block
  │
  ├─► Success Path
  │   └─► Return formatted response
  │
  └─► Error Occurs
      │
      ▼
  Catch Block
      │
      ├─► API Error (401, 403, 404, etc.)
      │   └─► Return HTTP error + message
      │
      ├─► OAuth Error
      │   └─► Redirect to authentication
      │
      ├─► Validation Error
      │   └─► Return 400 + details
      │
      └─► Unknown Error
          └─► Return 500 + safe message
```

## Security Layers

```
┌───────────────────────────────────────────────┐
│          Security Architecture                 │
└───────────────────────────────────────────────┘

1. Network Layer
   • Docker network isolation
   • Port exposure control
   • CORS configuration

2. Authentication Layer
   • OAuth 2.0 authorization
   • Token-based authentication
   • Automatic token refresh

3. Authorization Layer
   • Google Drive permissions
   • Scope-based access control
   • User-level permissions

4. Data Layer
   • Secure token storage
   • Environment variable secrets
   • No credentials in code

5. Application Layer
   • Input validation
   • Error message sanitization
   • Request/response logging
```

## Scalability Considerations

### Current Architecture
- Single instance
- In-memory state
- File-based token storage

### Future Enhancements
```
┌─────────────────────────────────────────┐
│     Scalable Architecture                │
└─────────────────────────────────────────┘

Load Balancer
     │
     ├─► Server Instance 1 ──┐
     │                       │
     ├─► Server Instance 2 ──┼─► Redis (session/tokens)
     │                       │
     └─► Server Instance 3 ──┘
                │
                └─► PostgreSQL (metadata/logs)
```

## Monitoring Points

```
Application Metrics:
  • Request rate
  • Response times
  • Error rates
  • Authentication success/failure

System Metrics:
  • CPU usage
  • Memory usage
  • Network I/O
  • Disk I/O

Business Metrics:
  • Files created/updated
  • Active users
  • API quota usage
  • Popular tools
```

## Integration Patterns

### As MCP Server
```
Claude Desktop
    │
    └─► Configured to use HTTP transport
         to localhost:3000/mcp/execute
              │
              └─► Makes tool calls as needed
```

### As Standalone API
```
Any HTTP Client
    │
    └─► POST /mcp/execute
         with tool name and arguments
              │
              └─► Receives JSON response
```

### Via SDK
```
Custom Application
    │
    └─► Import MCP SDK
         │
         └─► Connect to server via HTTP
              │
              └─► Call tools programmatically
```

---

This architecture provides a solid foundation for a production-ready MCP server with room for growth and enhancement.
