export var JsonRpcErrorCode;
(function (JsonRpcErrorCode) {
    // JSON-RPC 2.0 standard errors
    JsonRpcErrorCode[JsonRpcErrorCode["ParseError"] = -32700] = "ParseError";
    JsonRpcErrorCode[JsonRpcErrorCode["InvalidRequest"] = -32600] = "InvalidRequest";
    JsonRpcErrorCode[JsonRpcErrorCode["MethodNotFound"] = -32601] = "MethodNotFound";
    JsonRpcErrorCode[JsonRpcErrorCode["InvalidParams"] = -32602] = "InvalidParams";
    JsonRpcErrorCode[JsonRpcErrorCode["InternalError"] = -32603] = "InternalError";
    // Custom MCP errors
    JsonRpcErrorCode[JsonRpcErrorCode["Unauthorized"] = -32001] = "Unauthorized";
    JsonRpcErrorCode[JsonRpcErrorCode["UpstreamError"] = -32002] = "UpstreamError";
    JsonRpcErrorCode[JsonRpcErrorCode["RateLimitExceeded"] = -32003] = "RateLimitExceeded";
    JsonRpcErrorCode[JsonRpcErrorCode["Forbidden"] = -32004] = "Forbidden";
})(JsonRpcErrorCode || (JsonRpcErrorCode = {}));
export class McpError extends Error {
    code;
    data;
    constructor(code, message, data) {
        super(message);
        this.code = code;
        this.data = data;
        this.name = 'McpError';
    }
}
export function mapToMcpError(error) {
    if (error instanceof McpError) {
        return {
            code: error.code,
            message: error.message,
            data: error.data,
        };
    }
    // Map common error patterns
    if (error?.code && Object.values(JsonRpcErrorCode).includes(error.code)) {
        return {
            code: error.code,
            message: error.message || 'Unknown error',
            data: error.data,
        };
    }
    // Check for Google API errors
    if (error?.response?.status === 401 || error?.status === 401) {
        return {
            code: JsonRpcErrorCode.Unauthorized,
            message: 'Unauthorized: Authentication failed',
            data: { type: 'AuthenticationError' },
        };
    }
    if (error?.response?.status === 403 || error?.status === 403) {
        return {
            code: JsonRpcErrorCode.Unauthorized,
            message: 'Unauthorized: Insufficient permissions',
            data: { type: 'PermissionError' },
        };
    }
    if (error?.response?.status === 429 || error?.status === 429) {
        return {
            code: JsonRpcErrorCode.RateLimitExceeded,
            message: 'Rate limit exceeded',
            data: { type: 'RateLimitError' },
        };
    }
    // Default to internal error
    return {
        code: JsonRpcErrorCode.InternalError,
        message: error?.message || 'Internal server error',
        data: process.env.NODE_ENV === 'development' ? { originalError: String(error) } : undefined,
    };
}
//# sourceMappingURL=errors.js.map