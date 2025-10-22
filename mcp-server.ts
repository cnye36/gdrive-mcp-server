import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { GoogleDriveClient } from './google-drive-client.js';

export class GoogleDriveMCPServer {
  private server: Server;
  private driveClient: GoogleDriveClient;

  constructor(driveClient: GoogleDriveClient) {
    this.driveClient = driveClient;
    this.server = new Server(
      {
        name: 'google-drive-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.getTools(),
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'list_files':
            return await this.listFiles(args);
          case 'get_file':
            return await this.getFile(args);
          case 'download_file':
            return await this.downloadFile(args);
          case 'search_files':
            return await this.searchFiles(args);
          case 'create_file':
            return await this.createFile(args);
          case 'update_file':
            return await this.updateFile(args);
          case 'delete_file':
            return await this.deleteFile(args);
          case 'create_folder':
            return await this.createFolder(args);
          case 'copy_file':
            return await this.copyFile(args);
          case 'move_file':
            return await this.moveFile(args);
          case 'share_file':
            return await this.shareFile(args);
          case 'get_permissions':
            return await this.getPermissions(args);
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${errorMessage}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private getTools(): Tool[] {
    return [
      {
        name: 'list_files',
        description: 'List files in Google Drive. Can filter by folder or custom query.',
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
        },
      },
      {
        name: 'get_file',
        description: 'Get metadata for a specific file by ID',
        inputSchema: {
          type: 'object',
          properties: {
            fileId: {
              type: 'string',
              description: 'The ID of the file',
            },
          },
          required: ['fileId'],
        },
      },
      {
        name: 'download_file',
        description: 'Download file content by ID. Returns base64 encoded content.',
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
        },
      },
      {
        name: 'search_files',
        description: 'Search for files by name',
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
        },
      },
      {
        name: 'create_file',
        description: 'Create a new file in Google Drive',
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
        },
      },
      {
        name: 'update_file',
        description: 'Update an existing file\'s content',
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
        },
      },
      {
        name: 'delete_file',
        description: 'Delete a file from Google Drive',
        inputSchema: {
          type: 'object',
          properties: {
            fileId: {
              type: 'string',
              description: 'ID of the file to delete',
            },
          },
          required: ['fileId'],
        },
      },
      {
        name: 'create_folder',
        description: 'Create a new folder in Google Drive',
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
        },
      },
      {
        name: 'copy_file',
        description: 'Create a copy of a file',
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
        },
      },
      {
        name: 'move_file',
        description: 'Move a file to a different folder',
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
        },
      },
      {
        name: 'share_file',
        description: 'Share a file with another user',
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
              description: 'Permission role: "reader", "writer", or "commenter"',
              enum: ['reader', 'writer', 'commenter'],
              default: 'reader',
            },
          },
          required: ['fileId', 'email'],
        },
      },
      {
        name: 'get_permissions',
        description: 'Get the sharing permissions for a file',
        inputSchema: {
          type: 'object',
          properties: {
            fileId: {
              type: 'string',
              description: 'ID of the file',
            },
          },
          required: ['fileId'],
        },
      },
    ];
  }

  private async listFiles(args: any) {
    const files = await this.driveClient.listFiles(
      args.pageSize,
      args.query,
      args.folderId
    );

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(files, null, 2),
        },
      ],
    };
  }

  private async getFile(args: any) {
    const file = await this.driveClient.getFile(args.fileId);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(file, null, 2),
        },
      ],
    };
  }

  private async downloadFile(args: any) {
    let content: Buffer;

    if (args.exportMimeType) {
      content = await this.driveClient.exportFile(args.fileId, args.exportMimeType);
    } else {
      content = await this.driveClient.downloadFile(args.fileId);
    }

    return {
      content: [
        {
          type: 'text',
          text: content.toString('base64'),
        },
      ],
    };
  }

  private async searchFiles(args: any) {
    const files = await this.driveClient.searchFiles(args.query, args.pageSize);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(files, null, 2),
        },
      ],
    };
  }

  private async createFile(args: any) {
    const file = await this.driveClient.createFile(
      args.name,
      args.content,
      args.mimeType,
      args.parentId
    );

    return {
      content: [
        {
          type: 'text',
          text: `File created successfully: ${JSON.stringify(file, null, 2)}`,
        },
      ],
    };
  }

  private async updateFile(args: any) {
    const file = await this.driveClient.updateFile(
      args.fileId,
      args.content,
      args.mimeType
    );

    return {
      content: [
        {
          type: 'text',
          text: `File updated successfully: ${JSON.stringify(file, null, 2)}`,
        },
      ],
    };
  }

  private async deleteFile(args: any) {
    await this.driveClient.deleteFile(args.fileId);

    return {
      content: [
        {
          type: 'text',
          text: `File ${args.fileId} deleted successfully`,
        },
      ],
    };
  }

  private async createFolder(args: any) {
    const folder = await this.driveClient.createFolder(args.name, args.parentId);

    return {
      content: [
        {
          type: 'text',
          text: `Folder created successfully: ${JSON.stringify(folder, null, 2)}`,
        },
      ],
    };
  }

  private async copyFile(args: any) {
    const file = await this.driveClient.copyFile(
      args.fileId,
      args.newName,
      args.parentId
    );

    return {
      content: [
        {
          type: 'text',
          text: `File copied successfully: ${JSON.stringify(file, null, 2)}`,
        },
      ],
    };
  }

  private async moveFile(args: any) {
    const file = await this.driveClient.moveFile(args.fileId, args.newParentId);

    return {
      content: [
        {
          type: 'text',
          text: `File moved successfully: ${JSON.stringify(file, null, 2)}`,
        },
      ],
    };
  }

  private async shareFile(args: any) {
    await this.driveClient.shareFile(args.fileId, args.email, args.role);

    return {
      content: [
        {
          type: 'text',
          text: `File ${args.fileId} shared with ${args.email} as ${args.role}`,
        },
      ],
    };
  }

  private async getPermissions(args: any) {
    const permissions = await this.driveClient.getFilePermissions(args.fileId);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(permissions, null, 2),
        },
      ],
    };
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Google Drive MCP Server running on stdio');
  }
}
