export interface JsonRpcRequest {
  jsonrpc: '2.0';
  method: string;
  params?: any;
  id?: string | number | null;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  result?: any;
  error?: JsonRpcError;
  id?: string | number | null;
}

export interface JsonRpcError {
  code: number;
  message: string;
  data?: any;
}

export function parseJsonRpcRequest(body: any): JsonRpcRequest | null {
  if (!body || typeof body !== 'object') {
    return null;
  }

  if (body.jsonrpc !== '2.0') {
    return null;
  }

  if (typeof body.method !== 'string') {
    return null;
  }

  return {
    jsonrpc: '2.0',
    method: body.method,
    params: body.params,
    id: body.id ?? null,
  };
}

export function createSuccessResponse(id: string | number | null, result: any): JsonRpcResponse {
  return {
    jsonrpc: '2.0',
    result,
    id,
  };
}

export function createErrorResponse(
  id: string | number | null,
  code: number,
  message: string,
  data?: any
): JsonRpcResponse {
  return {
    jsonrpc: '2.0',
    error: {
      code,
      message,
      data,
    },
    id,
  };
}

export function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
