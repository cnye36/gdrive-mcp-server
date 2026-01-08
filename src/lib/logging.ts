interface LogContext {
  [key: string]: any;
}

export class Logger {
  private serviceName: string;

  constructor(serviceName: string = 'gdrive-mcp-server') {
    this.serviceName = serviceName;
  }

  logRequest(method: string, requestId: string, context?: LogContext): void {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'info',
        service: this.serviceName,
        type: 'request',
        method,
        requestId,
        ...context,
      })
    );
  }

  logToolCall(
    toolName: string,
    userId: string | undefined,
    durationMs: number,
    success: boolean,
    context?: LogContext
  ): void {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: success ? 'info' : 'error',
        service: this.serviceName,
        type: 'tool_call',
        tool: toolName,
        userId: userId || 'unknown',
        durationMs,
        success,
        ...context,
      })
    );
  }

  logError(error: Error, context?: LogContext): void {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'error',
        service: this.serviceName,
        type: 'error',
        message: error.message,
        ...context,
      })
    );
  }

  logInfo(message: string, context?: LogContext): void {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'info',
        service: this.serviceName,
        type: 'info',
        message,
        ...context,
      })
    );
  }
}

export const logger = new Logger();
