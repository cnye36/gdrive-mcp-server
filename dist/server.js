import { listTools, findTool } from './tools/index.js';
import { GoogleDriveClient } from './google-drive-client.js';
import { JsonRpcErrorCode } from './lib/errors.js';
import { logger } from './lib/logging.js';
import Ajv from 'ajv';
// Ajv 8+ with ES modules - handle both default and named export
const AjvConstructor = (typeof Ajv === 'function' ? Ajv : Ajv.default || Ajv);
const ajv = new AjvConstructor({ allErrors: true });
export function getCapabilities() {
    return {
        tools: {},
    };
}
export function getServerInfo() {
    return {
        name: 'google-drive-mcp-server',
        version: '1.0.0',
    };
}
export function listToolsForMcp() {
    return listTools();
}
export async function executeTool(name, args, tokens, requestId) {
    const startTime = Date.now();
    // Find the tool definition
    const tool = findTool(name);
    if (!tool) {
        throw {
            code: JsonRpcErrorCode.MethodNotFound,
            message: `Tool not found: ${name}`,
        };
    }
    // Validate input schema
    const validate = ajv.compile(tool.inputSchema);
    const valid = validate(args);
    if (!valid) {
        throw {
            code: JsonRpcErrorCode.InvalidParams,
            message: `Invalid parameters: ${ajv.errorsText(validate.errors)}`,
            data: { errors: validate.errors },
        };
    }
    // Extract user/token info for logging (no sensitive data)
    const userId = tokens?.user_id || tokens?.sub || 'unknown';
    try {
        // Create Google Drive client with tokens
        if (!tokens || !tokens.access_token) {
            throw {
                code: JsonRpcErrorCode.Unauthorized,
                message: 'Unauthorized: OAuth tokens are required',
                data: { type: 'AuthenticationError' },
            };
        }
        const googleTokens = {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            expiry_date: tokens.expiry_date,
            token_type: tokens.token_type,
            scope: tokens.scope,
        };
        const driveClient = new GoogleDriveClient(googleTokens);
        // Execute the tool handler
        const result = await tool.handler(args, driveClient);
        const durationMs = Date.now() - startTime;
        logger.logToolCall(name, userId, durationMs, true, { requestId });
        // Return in MCP content format
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        const durationMs = Date.now() - startTime;
        logger.logToolCall(name, userId, durationMs, false, {
            requestId,
            error: error?.message || String(error),
        });
        // Re-throw to be handled by error mapper
        throw error;
    }
}
//# sourceMappingURL=server.js.map