import { listTools, findTool } from './tools/index.js';
import { GoogleDriveClient } from './google-drive-client.js';
import { JsonRpcErrorCode } from './lib/errors.js';
import { logger } from './lib/logging.js';
import Ajv from 'ajv';
// Ajv 8+ with ES modules - handle both default and named export
const AjvConstructor = (typeof Ajv === 'function' ? Ajv : Ajv.default || Ajv);
const ajv = new AjvConstructor({ allErrors: true });
/** Read-only mode: when true, write tools are rejected. Default true. Set READ_ONLY=false to allow writes. */
export function isReadOnly() {
    const v = process.env.READ_ONLY;
    return v !== 'false' && v !== '0';
}
export function getCapabilities() {
    return {
        tools: {},
    };
}
export function getServerInfo() {
    return {
        name: 'google-drive-mcp-server',
        version: '1.0.0',
        readOnly: isReadOnly(),
    };
}
export function listToolsForMcp() {
    const tools = listTools();
    if (isReadOnly()) {
        return tools.filter((t) => !findTool(t.name)?.requiresWrite);
    }
    return tools;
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
    if (tool.requiresWrite && isReadOnly()) {
        throw {
            code: JsonRpcErrorCode.Forbidden,
            message: 'Server is in read-only mode. Write operations are disabled. Set READ_ONLY=false to allow writes.',
            data: { type: 'ReadOnlyError', tool: name },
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
        // Create Google Drive client with Bearer token from Authorization header
        if (!tokens || !tokens.access_token) {
            throw {
                code: JsonRpcErrorCode.Unauthorized,
                message: 'Unauthorized: Bearer token required. Send Authorization: Bearer <access_token> header.',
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