export enum JsonRpcErrorCode {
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
  Forbidden = -32004,
}

export class McpError extends Error {
  constructor(
    public code: JsonRpcErrorCode,
    message: string,
    public data?: any
  ) {
    super(message);
    this.name = 'McpError';
  }
}

export function mapToMcpError(error: any): { code: JsonRpcErrorCode; message: string; data?: any } {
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
