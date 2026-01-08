import { GoogleDriveClient } from '../google-drive-client.js';
export interface ToolDefinition {
    name: string;
    description: string;
    requiresWrite?: boolean;
    inputSchema: {
        type: 'object';
        properties: Record<string, any>;
        required?: string[];
        additionalProperties?: boolean;
    };
    handler: (args: any, client: GoogleDriveClient) => Promise<any>;
}
//# sourceMappingURL=types.d.ts.map