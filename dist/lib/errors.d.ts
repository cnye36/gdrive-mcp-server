export declare enum JsonRpcErrorCode {
    ParseError = -32700,
    InvalidRequest = -32600,
    MethodNotFound = -32601,
    InvalidParams = -32602,
    InternalError = -32603,
    Unauthorized = -32001,
    UpstreamError = -32002,
    RateLimitExceeded = -32003,
    Forbidden = -32004
}
export declare class McpError extends Error {
    code: JsonRpcErrorCode;
    data?: any | undefined;
    constructor(code: JsonRpcErrorCode, message: string, data?: any | undefined);
}
export declare function mapToMcpError(error: any): {
    code: JsonRpcErrorCode;
    message: string;
    data?: any;
};
//# sourceMappingURL=errors.d.ts.map