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
export declare function parseJsonRpcRequest(body: any): JsonRpcRequest | null;
export declare function createSuccessResponse(id: string | number | null, result: any): JsonRpcResponse;
export declare function createErrorResponse(id: string | number | null, code: number, message: string, data?: any): JsonRpcResponse;
export declare function generateRequestId(): string;
//# sourceMappingURL=jsonrpc.d.ts.map