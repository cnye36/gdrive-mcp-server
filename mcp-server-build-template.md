# MCP Server Best Practices Template

This template standardizes MCP server implementation for consistency across all servers. Follow this template when building new MCP servers to ensure they work reliably with any host and client.

## Core Principles

Every MCP server MUST:
- Use JSON-RPC 2.0 protocol over HTTP
- Advertise capabilities cleanly on initialize
- Support dynamic discovery (tools/list, prompts/list, resources/list)
- Be deterministic in tool schemas
- Enforce auth on execution, NOT on discovery
- Follow consistent logging, error handling, and validation conventions

---

## 1. Protocol & Transport

### JSON-RPC 2.0 Over HTTP

**MANDATORY**: Implement a single `POST /mcp` endpoint that handles all JSON-RPC 2.0 requests.

**Request Format:**
```json
{
  "jsonrpc": "2.0",
  "method": "tools/list",
  "params": {},
  "id": 1
}
```

**Success Response Format:**
```json
{
  "jsonrpc": "2.0",
  "result": {
    "tools": [...]
  },
  "id": 1
}
```

**Error Response Format:**
```json
{
  "jsonrpc": "2.0",
  "error": {
    "code": -32601,
    "message": "Method not found",
    "data": {}
  },
  "id": 1
}
```

### Required JSON-RPC Methods

Implement these MCP JSON-RPC methods:

1. **`initialize`** - MUST be callable without auth
   - Returns: `protocolVersion`, `capabilities`, `serverInfo`
   - Capabilities MUST explicitly indicate which features are supported

2. **`tools/list`** - MUST be callable without auth (discovery)
   - Returns: Array of tools with complete schemas
   - NO authentication required - this is static metadata

3. **`tools/call`** - MUST enforce auth
   - Parameters: `name` (required), `arguments` (optional)
   - Auth: `Authorization: Bearer <access_token>` header (per RFC 6750 / MCP spec)
   - Returns: MCP content array format

4. **`prompts/list`** - MUST be callable without auth
   - Returns: Array of prompts (or empty array if not supported)

5. **`resources/list`** - MUST be callable without auth
   - Returns: Array of resources (or empty array if not supported)

---

## 2. Discovery Behavior (NON-NEGOTIABLE)

**CRITICAL RULE**: `tools/list`, `prompts/list`, and `resources/list` MUST be callable WITHOUT end-user authentication.

**Why**: 
- These endpoints return static metadata required for client discovery UX
- Clients need to know what tools are available before authenticating
- This is the standard pattern that makes MCP discovery systems work
- Even if not explicitly required by the MCP spec, it's necessary for practical interoperability

**Rationale**: Discovery systems (like your host app) need to query available tools to build the UI and understand capabilities. Requiring auth for discovery creates a chicken-and-egg problem where clients can't discover what authentication they might need.

**Implementation**:
- Do NOT require OAuth tokens or API keys for list endpoints
- If a tool requires auth at runtime, indicate this in the tool description (e.g., "Requires user OAuth token")
- Still list all tools, even those requiring auth - just document the requirement

---

## 3. Tool Definitions & Schemas

### Tool Structure

Every tool MUST have:

1. **Stable, namespaced name** (e.g., `gmail.listLabels`, `gdrive.listFiles`)
   - Use format: `{service}.{action}` (camelCase)
   - Must be unique and stable across versions

2. **Clear description**
   - Explain what the tool does
   - Mention if auth is required: "Requires user OAuth token"

3. **Complete JSON Schema input (`inputSchema`)**
   ```typescript
   {
     type: "object",
     properties: {
       // Define all parameters with types
       id: {
         type: "string",
         description: "Message ID"
       },
       format: {
         type: "string",
         enum: ["full", "metadata"],
         description: "Message format"
       }
     },
     required: ["id"],  // List required parameters
     additionalProperties: false  // Recommended: strict validation
   }
   ```

4. **Handler function**
   - Accepts: `(args: any, tokens?: any) => Promise<any>`
   - Returns: Result that will be serialized to JSON in MCP content format

### Tool Registration

**MANDATORY**: Tool registration MUST be centralized and guaranteed to run.

- Define all tools in `src/tools/index.ts`
- Export tools array: `export const tools: ToolDefinition[] = [...]`
- Import and use this array in `src/server.ts`
- NO "import side-effect" registration that can be tree-shaken or skipped

---

## 4. Authentication Model

### OAuth2 Per User (Recommended)

- Use OAuth2 per user
- Store refresh tokens securely (file, DB, or KMS)
- Mint access tokens server-side
- Support token refresh automatically

### Auth Enforcement Rules

**DO enforce auth on:**
- `tools/call` (always)
- `resources/read` (if resources contain user data)

**DO NOT enforce auth on:**
- `initialize`
- `tools/list`
- `prompts/list`
- `resources/list`

### Request Context

Resolve tenant/user identity from:
- `Authorization: Bearer <access_token>` header (required per MCP spec / RFC 6750)
- Tokens MUST NOT be passed in request body or params—only in headers

If auth is missing on execution:
- Return JSON-RPC error with code `-32001` (Unauthorized)
- Include human-readable error message

---

## 5. Error Handling Standards

### JSON-RPC Error Codes

Use standardized error codes:

```typescript
enum JsonRpcErrorCode {
  // JSON-RPC 2.0 standard errors
  ParseError = -32700,
  InvalidRequest = -32600,
  MethodNotFound = -32601,
  InvalidParams = -32602,
  InternalError = -32603,
  
  // Custom MCP errors
  Unauthorized = -32001,
  UpstreamError = -32002,
  RateLimitExceeded = -32003,
}
```

### Error Mapping

Map application errors to JSON-RPC errors:

- **Validation errors** → `InvalidParams` (-32602)
- **Auth errors** → `Unauthorized` (-32001)
- **Upstream API errors** → `UpstreamError` (-32002)
- **Unknown errors** → `InternalError` (-32603)

### Error Response Format

```json
{
  "jsonrpc": "2.0",
  "error": {
    "code": -32001,
    "message": "Unauthorized: Not authenticated",
    "data": {
      "type": "AuthenticationError"
    }
  },
  "id": 1
}
```

**NEVER** expose sensitive information in errors:
- No tokens, secrets, or passwords
- No full stack traces in production
- Sanitize upstream error details

---

## 6. Logging & Observability

### Structured Logging

Log every request with:
- Request method name
- Request ID (from headers or generate one)
- Timestamp
- Success/failure status

### Tool Execution Logging

Log tool calls with:
- Tool name
- User/tenant ID (if available)
- Execution duration (latency)
- Success/failure
- Error message (if failed)

### Security in Logging

**NEVER log:**
- Tokens, API keys, passwords
- Full message bodies containing sensitive content
- Personal information (PII) unless necessary and approved

**Example log structure:**
```typescript
logger.logRequest('tools/call', requestId, { tool: toolName });
logger.logToolCall(toolName, userId, durationMs, success, { ...context });
```

---

## 7. Server Lifecycle

### Startup Requirements

1. **Register all handlers/tools/prompts/resources BEFORE `listen()`**
   - Ensure all tools are loaded and available before accepting requests

2. **Log startup information:**
   ```
   - Version
   - Transport type (HTTP)
   - Base path (/mcp)
   - Environment mode (development/production)
   - Port
   - Capabilities
   ```

### Health Check Endpoint

Implement `GET /health` endpoint:
```json
{
  "status": "ok",
  "service": "your-service-name",
  "version": "1.0.0"
}
```

---

## 8. Project Structure

### Recommended Directory Layout

```
src/
├── index.ts              # Bootstrap: env, transport, wiring
├── server.ts             # MCP server instance + handler registration
├── config.ts             # Configuration management
├── tools/
│   ├── index.ts          # All tool definitions (centralized)
│   └── types.ts          # Tool definition types
├── lib/
│   ├── jsonrpc.ts        # JSON-RPC 2.0 utilities
│   ├── errors.ts         # Error handling utilities
│   └── logging.ts        # Structured logging
├── auth/
│   ├── oauth.ts          # OAuth client
│   └── token-store.ts    # Token storage adapter
└── [service-specific]/   # Service-specific client code
    └── client.ts
```

### File Responsibilities

- **`src/index.ts`**: 
  - Parse environment variables
  - Set up Express/HTTP server
  - Wire routes
  - Start server

- **`src/server.ts`**:
  - MCP handler registration
  - Capability definition
  - Tool listing
  - Tool execution

- **`src/tools/index.ts`**:
  - Single source of truth for all tools
  - Tool definitions with schemas
  - Handler functions

- **`src/lib/jsonrpc.ts`**:
  - JSON-RPC request parsing
  - Response creation utilities
  - Error response helpers

---

## 9. Tool Output Format

### MCP Content Format

All tool outputs MUST return MCP content array format:

```typescript
{
  content: [
    {
      type: "text",
      text: JSON.stringify(result, null, 2)
    }
  ]
}
```

**Rationale**: MCP clients expect this format. Even if your result is structured JSON, wrap it in the content array with type "text".

---

## 10. Security Best Practices

### Input Validation

- Validate ALL input against JSON Schema
- Check required parameters
- Enforce `additionalProperties: false` when specified
- Reject invalid parameter types

### Prompt Injection Protection

- Treat "prompt injection" as expected input
- NEVER execute arbitrary URLs/commands from tool input without validation
- Use allowlists for file paths, URLs, and commands
- Sanitize file paths to prevent directory traversal

### Rate Limiting

- Implement rate limiting per tenant/user
- Return `RateLimitExceeded` (-32003) when limit exceeded
- Include retry-after information in error data

### OAuth Scope Management

- Use principle of least privilege
- Only request OAuth scopes actually needed
- Document required scopes in tool descriptions

---

## 11. Testing Requirements

### Discovery Smoke Test

**MUST pass:**
```bash
# Test tools/list
curl -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
# Should return non-empty tools array

# Test initialize
curl -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"initialize","id":1}'
# Should return capabilities and server info

# Test prompts/list
curl -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"prompts/list","id":1}'
# Should return prompts array (empty if not supported)

# Test resources/list
curl -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"resources/list","id":1}'
# Should return resources array (empty if not supported)
```

### Execution Auth Test

**MUST pass:**
```bash
# Without auth - should return unauthorized error
curl -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"tool.name"},"id":1}'
# Should return error code -32001

# With auth - should succeed (or return appropriate result)
curl -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <access_token>" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"tool.name"},"id":1}'
# Should return success or appropriate result
```

---

## 12. Implementation Checklist

When building a new MCP server, ensure:

- [ ] Single `POST /mcp` endpoint handles all JSON-RPC 2.0 requests
- [ ] `initialize` method returns capabilities and server info
- [ ] `tools/list` works without auth and returns complete schemas
- [ ] `tools/call` enforces auth and validates input schema
- [ ] All tools have namespaced names (e.g., `service.action`)
- [ ] All tools have complete JSON Schema input definitions
- [ ] Tool registration is centralized in `src/tools/index.ts`
- [ ] Error handling uses proper JSON-RPC error codes
- [ ] Structured logging implemented with request IDs
- [ ] Health check endpoint exists
- [ ] Startup logs include version, transport, and capabilities
- [ ] No sensitive data in logs or error messages
- [ ] Input validation enforces required parameters and additionalProperties
- [ ] Discovery smoke tests pass
- [ ] Execution auth tests pass

---

## Example: Complete Tool Definition

```typescript
// src/tools/index.ts
export const tools: ToolDefinition[] = [
  {
    name: 'gmail.sendMessage',
    description: 'Send an email via Gmail. Requires user OAuth token with write permissions.',
    requiresWrite: true,
    inputSchema: {
      type: 'object',
      properties: {
        to: {
          type: 'string',
          description: 'Recipient email address',
        },
        subject: {
          type: 'string',
          description: 'Email subject',
        },
        body: {
          type: 'string',
          description: 'Email body (plain text)',
        },
      },
      required: ['to', 'subject', 'body'],
      additionalProperties: false,
    },
    handler: async (args: any, tokens?: any) => {
      // Implementation here
      return { success: true, messageId: '...' };
    },
  },
];
```

---

## Example: JSON-RPC Handler

```typescript
// src/index.ts
app.post('/mcp', async (req, res) => {
  const requestId = req.headers['x-request-id'] || generateRequestId();
  
  try {
    const jsonRpcReq = parseJsonRpcRequest(req.body);
    
    if (!jsonRpcReq) {
      return res.status(400).json(
        createErrorResponse(null, JsonRpcErrorCode.InvalidRequest, 'Invalid JSON-RPC 2.0 request')
      );
    }

    logger.logRequest(jsonRpcReq.method, requestId);

    let result: any;
    
    switch (jsonRpcReq.method) {
      case 'initialize':
        result = {
          protocolVersion: '2024-11-05',
          capabilities: getCapabilities(),
          serverInfo: { name: 'service-name', version: '1.0.0' },
        };
        break;
        
      case 'tools/list':
        result = { tools: listTools() };
        break;
        
      case 'tools/call':
        const { name, arguments: args } = jsonRpcReq.params || {};
        const tokens = extractBearerToken(req);  // Authorization: Bearer <token>
        const toolResult = await executeTool(name, args, tokens, requestId);
        result = {
          content: [{ type: 'text', text: JSON.stringify(toolResult, null, 2) }],
        };
        break;
        
      default:
        return res.json(
          createErrorResponse(jsonRpcReq.id ?? null, JsonRpcErrorCode.MethodNotFound, `Method not found: ${jsonRpcReq.method}`)
        );
    }

    res.json(createSuccessResponse(jsonRpcReq.id ?? null, result));
    
  } catch (error: any) {
    const mcpError = mapToMcpError(error);
    res.json(createErrorResponse(req.body?.id || null, mcpError.code, mcpError.message, mcpError.data));
  }
});
```

---

## Final Notes

- This template ensures consistency across all MCP servers
- Follow the checklist when building new servers
- Test discovery endpoints before deploying
- Keep tool definitions simple, focused, and well-documented
- Prioritize security and proper error handling
- Use structured logging for observability

---

**Last Updated**: Based on MCP specification and implementation best practices
**Protocol Version**: 2024-11-05
