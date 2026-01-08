import { ToolDefinition } from './types.js';
export declare const tools: ToolDefinition[];
export declare function listTools(): {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: Record<string, any>;
        required?: string[];
        additionalProperties?: boolean;
    };
}[];
export declare function findTool(name: string): ToolDefinition | undefined;
//# sourceMappingURL=index.d.ts.map