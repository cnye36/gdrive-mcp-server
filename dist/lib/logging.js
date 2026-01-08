export class Logger {
    serviceName;
    constructor(serviceName = 'gdrive-mcp-server') {
        this.serviceName = serviceName;
    }
    logRequest(method, requestId, context) {
        console.log(JSON.stringify({
            timestamp: new Date().toISOString(),
            level: 'info',
            service: this.serviceName,
            type: 'request',
            method,
            requestId,
            ...context,
        }));
    }
    logToolCall(toolName, userId, durationMs, success, context) {
        console.log(JSON.stringify({
            timestamp: new Date().toISOString(),
            level: success ? 'info' : 'error',
            service: this.serviceName,
            type: 'tool_call',
            tool: toolName,
            userId: userId || 'unknown',
            durationMs,
            success,
            ...context,
        }));
    }
    logError(error, context) {
        console.error(JSON.stringify({
            timestamp: new Date().toISOString(),
            level: 'error',
            service: this.serviceName,
            type: 'error',
            message: error.message,
            ...context,
        }));
    }
    logInfo(message, context) {
        console.log(JSON.stringify({
            timestamp: new Date().toISOString(),
            level: 'info',
            service: this.serviceName,
            type: 'info',
            message,
            ...context,
        }));
    }
}
export const logger = new Logger();
//# sourceMappingURL=logging.js.map