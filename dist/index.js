import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
/** Extract Bearer token from Authorization header per RFC 6750 / MCP spec */
function extractBearerToken(req) {
    const auth = req.headers.authorization;
    if (!auth || typeof auth !== 'string')
        return null;
    const match = auth.match(/^Bearer\s+(.+)$/i);
    if (!match)
        return null;
    const token = match[1].trim();
    return token ? { access_token: token } : null;
}
import { parseJsonRpcRequest, createSuccessResponse, createErrorResponse, generateRequestId, } from './lib/jsonrpc.js';
import { JsonRpcErrorCode, mapToMcpError } from './lib/errors.js';
import { logger } from './lib/logging.js';
import { getCapabilities, getServerInfo, listToolsForMcp, executeTool, isReadOnly, } from './server.js';
dotenv.config();
const app = express();
const port = process.env.PORT || 3002;
const environment = process.env.NODE_ENV || 'development';
// Middleware
app.use(cors());
app.use(express.json());
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'google-drive-mcp-server',
        version: '1.0.0',
        readOnly: isReadOnly(),
    });
});
// Single JSON-RPC 2.0 endpoint
app.post('/mcp', async (req, res) => {
    const requestId = req.headers['x-request-id'] || generateRequestId();
    try {
        const jsonRpcReq = parseJsonRpcRequest(req.body);
        if (!jsonRpcReq) {
            return res
                .status(400)
                .json(createErrorResponse(null, JsonRpcErrorCode.InvalidRequest, 'Invalid JSON-RPC 2.0 request'));
        }
        logger.logRequest(jsonRpcReq.method, requestId);
        let result;
        switch (jsonRpcReq.method) {
            case 'initialize':
                result = {
                    protocolVersion: '2024-11-05',
                    capabilities: getCapabilities(),
                    serverInfo: getServerInfo(),
                };
                break;
            case 'tools/list':
                // Discovery - NO auth required
                result = {
                    tools: listToolsForMcp(),
                };
                break;
            case 'tools/call':
                // Execution - auth REQUIRED via Authorization: Bearer <token> header
                const { name, arguments: args } = jsonRpcReq.params || {};
                const tokens = extractBearerToken(req);
                if (!name) {
                    return res.json(createErrorResponse(jsonRpcReq.id ?? null, JsonRpcErrorCode.InvalidParams, 'Tool name is required'));
                }
                const toolResult = await executeTool(name, args || {}, tokens, requestId);
                result = toolResult;
                break;
            case 'prompts/list':
                // Discovery - NO auth required
                result = {
                    prompts: [],
                };
                break;
            case 'resources/list':
                // Discovery - NO auth required
                result = {
                    resources: [],
                };
                break;
            default:
                return res.json(createErrorResponse(jsonRpcReq.id ?? null, JsonRpcErrorCode.MethodNotFound, `Method not found: ${jsonRpcReq.method}`));
        }
        res.json(createSuccessResponse(jsonRpcReq.id ?? null, result));
    }
    catch (error) {
        const mcpError = mapToMcpError(error);
        res.json(createErrorResponse(req.body?.id || null, mcpError.code, mcpError.message, mcpError.data));
    }
});
// Start server
app.listen(port, () => {
    logger.logInfo('Server started', {
        version: '1.0.0',
        transport: 'HTTP',
        basePath: '/mcp',
        environment,
        port,
        capabilities: getCapabilities(),
    });
    console.log('\n' + '='.repeat(60));
    console.log('Google Drive MCP Server');
    console.log('='.repeat(60));
    console.log(`Version: 1.0.0`);
    console.log(`Transport: HTTP`);
    console.log(`Base Path: /mcp`);
    console.log(`Environment: ${environment}`);
    console.log(`Port: ${port}`);
    console.log(`Health Check: http://localhost:${port}/health`);
    console.log(`JSON-RPC Endpoint: http://localhost:${port}/mcp`);
    console.log(`Capabilities: ${JSON.stringify(getCapabilities(), null, 2)}`);
    console.log('='.repeat(60) + '\n');
});
//# sourceMappingURL=index.js.map