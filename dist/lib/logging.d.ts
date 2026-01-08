interface LogContext {
    [key: string]: any;
}
export declare class Logger {
    private serviceName;
    constructor(serviceName?: string);
    logRequest(method: string, requestId: string, context?: LogContext): void;
    logToolCall(toolName: string, userId: string | undefined, durationMs: number, success: boolean, context?: LogContext): void;
    logError(error: Error, context?: LogContext): void;
    logInfo(message: string, context?: LogContext): void;
}
export declare const logger: Logger;
export {};
//# sourceMappingURL=logging.d.ts.map