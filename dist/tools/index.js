export const tools = [
    {
        name: 'gdrive.listFiles',
        description: 'List files in Google Drive. Can filter by folder or custom query. Requires user OAuth token.',
        inputSchema: {
            type: 'object',
            properties: {
                pageSize: {
                    type: 'number',
                    description: 'Number of files to return (default: 10)',
                    default: 10,
                },
                query: {
                    type: 'string',
                    description: 'Google Drive query string (e.g., "mimeType=\'image/jpeg\'")',
                },
                folderId: {
                    type: 'string',
                    description: 'ID of the folder to list files from',
                },
            },
            required: [],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            const files = await client.listFiles(args.pageSize || 10, args.query, args.folderId);
            return files;
        },
    },
    {
        name: 'gdrive.getFile',
        description: 'Get metadata for a specific file by ID. Requires user OAuth token.',
        inputSchema: {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    description: 'The ID of the file',
                },
            },
            required: ['fileId'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            const file = await client.getFile(args.fileId);
            return file;
        },
    },
    {
        name: 'gdrive.downloadFile',
        description: 'Download file content by ID. Returns base64 encoded content. Requires user OAuth token.',
        inputSchema: {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    description: 'The ID of the file to download',
                },
                exportMimeType: {
                    type: 'string',
                    description: 'For Google Docs, export mime type (e.g., "text/plain", "application/pdf")',
                },
            },
            required: ['fileId'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            let content;
            if (args.exportMimeType) {
                content = await client.exportFile(args.fileId, args.exportMimeType);
            }
            else {
                content = await client.downloadFile(args.fileId);
            }
            return {
                fileId: args.fileId,
                content: content.toString('base64'),
                mimeType: args.exportMimeType || 'application/octet-stream',
            };
        },
    },
    {
        name: 'gdrive.searchFiles',
        description: 'Search for files by name. Requires user OAuth token.',
        inputSchema: {
            type: 'object',
            properties: {
                query: {
                    type: 'string',
                    description: 'Search query (searches in file names)',
                },
                pageSize: {
                    type: 'number',
                    description: 'Number of results to return (default: 10)',
                    default: 10,
                },
            },
            required: ['query'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            const files = await client.searchFiles(args.query, args.pageSize || 10);
            return files;
        },
    },
    {
        name: 'gdrive.createFile',
        description: 'Create a new file in Google Drive. Requires user OAuth token with write permissions.',
        requiresWrite: true,
        inputSchema: {
            type: 'object',
            properties: {
                name: {
                    type: 'string',
                    description: 'Name of the file',
                },
                content: {
                    type: 'string',
                    description: 'Content of the file (text or base64 for binary)',
                },
                mimeType: {
                    type: 'string',
                    description: 'MIME type of the file (e.g., "text/plain", "application/json")',
                },
                parentId: {
                    type: 'string',
                    description: 'ID of the parent folder (optional)',
                },
            },
            required: ['name', 'content', 'mimeType'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            // Handle base64 content
            let content = args.content;
            if (args.content && typeof args.content === 'string' && args.content.match(/^[A-Za-z0-9+/=]+$/)) {
                // Check if it looks like base64
                try {
                    content = Buffer.from(args.content, 'base64');
                }
                catch {
                    // Not valid base64, use as string
                    content = args.content;
                }
            }
            const file = await client.createFile(args.name, content, args.mimeType, args.parentId);
            return file;
        },
    },
    {
        name: 'gdrive.updateFile',
        description: 'Update an existing file\'s content. Requires user OAuth token with write permissions.',
        requiresWrite: true,
        inputSchema: {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    description: 'ID of the file to update',
                },
                content: {
                    type: 'string',
                    description: 'New content for the file',
                },
                mimeType: {
                    type: 'string',
                    description: 'MIME type of the content',
                },
            },
            required: ['fileId', 'content'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            // Handle base64 content
            let content = args.content;
            if (args.content && typeof args.content === 'string' && args.content.match(/^[A-Za-z0-9+/=]+$/)) {
                try {
                    content = Buffer.from(args.content, 'base64');
                }
                catch {
                    content = args.content;
                }
            }
            const file = await client.updateFile(args.fileId, content, args.mimeType);
            return file;
        },
    },
    {
        name: 'gdrive.deleteFile',
        description: 'Delete a file from Google Drive. Requires user OAuth token with write permissions.',
        requiresWrite: true,
        inputSchema: {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    description: 'ID of the file to delete',
                },
            },
            required: ['fileId'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            await client.deleteFile(args.fileId);
            return { success: true, fileId: args.fileId };
        },
    },
    {
        name: 'gdrive.createFolder',
        description: 'Create a new folder in Google Drive. Requires user OAuth token with write permissions.',
        requiresWrite: true,
        inputSchema: {
            type: 'object',
            properties: {
                name: {
                    type: 'string',
                    description: 'Name of the folder',
                },
                parentId: {
                    type: 'string',
                    description: 'ID of the parent folder (optional)',
                },
            },
            required: ['name'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            const folder = await client.createFolder(args.name, args.parentId);
            return folder;
        },
    },
    {
        name: 'gdrive.copyFile',
        description: 'Create a copy of a file. Requires user OAuth token with write permissions.',
        requiresWrite: true,
        inputSchema: {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    description: 'ID of the file to copy',
                },
                newName: {
                    type: 'string',
                    description: 'Name for the copied file',
                },
                parentId: {
                    type: 'string',
                    description: 'ID of the destination folder (optional)',
                },
            },
            required: ['fileId', 'newName'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            const file = await client.copyFile(args.fileId, args.newName, args.parentId);
            return file;
        },
    },
    {
        name: 'gdrive.moveFile',
        description: 'Move a file to a different folder. Requires user OAuth token with write permissions.',
        requiresWrite: true,
        inputSchema: {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    description: 'ID of the file to move',
                },
                newParentId: {
                    type: 'string',
                    description: 'ID of the destination folder',
                },
            },
            required: ['fileId', 'newParentId'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            const file = await client.moveFile(args.fileId, args.newParentId);
            return file;
        },
    },
    {
        name: 'gdrive.shareFile',
        description: 'Share a file with another user. Requires user OAuth token with write permissions.',
        requiresWrite: true,
        inputSchema: {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    description: 'ID of the file to share',
                },
                email: {
                    type: 'string',
                    description: 'Email address of the user to share with',
                },
                role: {
                    type: 'string',
                    enum: ['reader', 'writer', 'commenter'],
                    description: 'Permission role: "reader", "writer", or "commenter"',
                    default: 'reader',
                },
            },
            required: ['fileId', 'email'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            await client.shareFile(args.fileId, args.email, args.role || 'reader');
            return { success: true, fileId: args.fileId, email: args.email, role: args.role || 'reader' };
        },
    },
    {
        name: 'gdrive.getPermissions',
        description: 'Get the sharing permissions for a file. Requires user OAuth token.',
        inputSchema: {
            type: 'object',
            properties: {
                fileId: {
                    type: 'string',
                    description: 'ID of the file',
                },
            },
            required: ['fileId'],
            additionalProperties: false,
        },
        handler: async (args, client) => {
            const permissions = await client.getFilePermissions(args.fileId);
            return permissions;
        },
    },
];
export function listTools() {
    return tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
    }));
}
export function findTool(name) {
    return tools.find((tool) => tool.name === name);
}
//# sourceMappingURL=index.js.map