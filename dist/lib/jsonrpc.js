export function parseJsonRpcRequest(body) {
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
export function createSuccessResponse(id, result) {
    return {
        jsonrpc: '2.0',
        result,
        id,
    };
}
export function createErrorResponse(id, code, message, data) {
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
export function generateRequestId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
//# sourceMappingURL=jsonrpc.js.map