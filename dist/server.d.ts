/** Read-only mode: when true, write tools are rejected. Default true. Set READ_ONLY=false to allow writes. */
export declare function isReadOnly(): boolean;
export interface ServerCapabilities {
    tools?: {};
    prompts?: {};
    resources?: {};
}
export declare function getCapabilities(): ServerCapabilities;
export declare function getServerInfo(): {
    name: string;
    version: string;
    readOnly: boolean;
};
export declare function listToolsForMcp(): {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: Record<string, any>;
        required?: string[];
        additionalProperties?: boolean;
    };
}[];
export declare function executeTool(name: string, args: any, tokens: any, requestId: string): Promise<any>;
//# sourceMappingURL=server.d.ts.map