import { google } from 'googleapis';
export class GoogleDriveClient {
    oauth2Client;
    drive;
    constructor(tokens) {
        // Create OAuth2 client without client ID/secret (not needed for API calls)
        this.oauth2Client = new google.auth.OAuth2();
        // Set the credentials directly from provided tokens
        this.oauth2Client.setCredentials(tokens);
        this.drive = google.drive({ version: 'v3', auth: this.oauth2Client });
    }
    async listFiles(pageSize = 10, query, folderId) {
        let q = query || '';
        if (folderId) {
            q += (q ? ' and ' : '') + `'${folderId}' in parents`;
        }
        if (!q.includes('trashed')) {
            q += (q ? ' and ' : '') + 'trashed = false';
        }
        const response = await this.drive.files.list({
            pageSize,
            fields: 'files(id, name, mimeType, size, createdTime, modifiedTime, parents, webViewLink)',
            q: q || undefined,
        });
        return response.data.files || [];
    }
    async getFile(fileId) {
        const response = await this.drive.files.get({
            fileId,
            fields: 'id, name, mimeType, size, createdTime, modifiedTime, parents, webViewLink, description',
        });
        return response.data;
    }
    async downloadFile(fileId) {
        const response = await this.drive.files.get({
            fileId,
            alt: 'media',
        }, { responseType: 'arraybuffer' });
        return Buffer.from(response.data);
    }
    async exportFile(fileId, mimeType) {
        const response = await this.drive.files.export({
            fileId,
            mimeType,
        }, { responseType: 'arraybuffer' });
        return Buffer.from(response.data);
    }
    async searchFiles(query, pageSize = 10) {
        const searchQuery = `name contains '${query}' and trashed = false`;
        return this.listFiles(pageSize, searchQuery);
    }
    async createFile(name, content, mimeType, parentId) {
        const fileMetadata = {
            name,
            parents: parentId ? [parentId] : undefined,
        };
        const media = {
            mimeType,
            body: typeof content === 'string' ? content : Buffer.from(content),
        };
        const response = await this.drive.files.create({
            requestBody: fileMetadata,
            media: media,
            fields: 'id, name, mimeType, webViewLink',
        });
        return response.data;
    }
    async updateFile(fileId, content, mimeType) {
        const media = mimeType
            ? {
                mimeType,
                body: typeof content === 'string' ? content : Buffer.from(content),
            }
            : undefined;
        const response = await this.drive.files.update({
            fileId,
            media: media,
            fields: 'id, name, mimeType, modifiedTime',
        });
        return response.data;
    }
    async deleteFile(fileId) {
        await this.drive.files.delete({ fileId });
    }
    async createFolder(name, parentId) {
        const fileMetadata = {
            name,
            mimeType: 'application/vnd.google-apps.folder',
            parents: parentId ? [parentId] : undefined,
        };
        const response = await this.drive.files.create({
            requestBody: fileMetadata,
            fields: 'id, name, mimeType',
        });
        return response.data;
    }
    async copyFile(fileId, newName, parentId) {
        const response = await this.drive.files.copy({
            fileId,
            requestBody: {
                name: newName,
                parents: parentId ? [parentId] : undefined,
            },
            fields: 'id, name, mimeType, webViewLink',
        });
        return response.data;
    }
    async moveFile(fileId, newParentId) {
        const file = await this.getFile(fileId);
        const previousParents = file.parents ? file.parents.join(',') : '';
        const response = await this.drive.files.update({
            fileId,
            addParents: newParentId,
            removeParents: previousParents,
            fields: 'id, name, parents',
        });
        return response.data;
    }
    async shareFile(fileId, email, role = 'reader') {
        await this.drive.permissions.create({
            fileId,
            requestBody: {
                type: 'user',
                role,
                emailAddress: email,
            },
        });
    }
    async getFilePermissions(fileId) {
        const response = await this.drive.permissions.list({
            fileId,
            fields: 'permissions(id, emailAddress, role, type)',
        });
        return response.data.permissions || [];
    }
}
//# sourceMappingURL=google-drive-client.js.map