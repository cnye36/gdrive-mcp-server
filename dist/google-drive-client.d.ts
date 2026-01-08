import { drive_v3 } from 'googleapis';
export interface GoogleTokens {
    access_token: string;
    refresh_token?: string;
    expiry_date?: number;
    token_type?: string;
    scope?: string;
}
export declare class GoogleDriveClient {
    private oauth2Client;
    private drive;
    constructor(tokens: GoogleTokens);
    listFiles(pageSize?: number, query?: string, folderId?: string): Promise<drive_v3.Schema$File[]>;
    getFile(fileId: string): Promise<drive_v3.Schema$File>;
    downloadFile(fileId: string): Promise<Buffer>;
    exportFile(fileId: string, mimeType: string): Promise<Buffer>;
    searchFiles(query: string, pageSize?: number): Promise<drive_v3.Schema$File[]>;
    createFile(name: string, content: string | Buffer, mimeType: string, parentId?: string): Promise<drive_v3.Schema$File>;
    updateFile(fileId: string, content: string | Buffer, mimeType?: string): Promise<drive_v3.Schema$File>;
    deleteFile(fileId: string): Promise<void>;
    createFolder(name: string, parentId?: string): Promise<drive_v3.Schema$File>;
    copyFile(fileId: string, newName: string, parentId?: string): Promise<drive_v3.Schema$File>;
    moveFile(fileId: string, newParentId: string): Promise<drive_v3.Schema$File>;
    shareFile(fileId: string, email: string, role?: 'reader' | 'writer' | 'commenter'): Promise<void>;
    getFilePermissions(fileId: string): Promise<drive_v3.Schema$Permission[]>;
}
//# sourceMappingURL=google-drive-client.d.ts.map