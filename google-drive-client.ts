import { google, drive_v3 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import * as fs from 'fs';
import * as path from 'path';

export class GoogleDriveClient {
  private oauth2Client: OAuth2Client;
  private drive: drive_v3.Drive;
  private tokenPath: string;

  constructor(
    clientId: string,
    clientSecret: string,
    redirectUri: string,
    tokenPath: string = '.tokens.json'
  ) {
    this.tokenPath = tokenPath;
    this.oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri
    );

    this.drive = google.drive({ version: 'v3', auth: this.oauth2Client });
    this.loadTokens();
  }

  private loadTokens(): void {
    try {
      if (fs.existsSync(this.tokenPath)) {
        const tokens = JSON.parse(fs.readFileSync(this.tokenPath, 'utf-8'));
        this.oauth2Client.setCredentials(tokens);
      }
    } catch (error) {
      console.log('No existing tokens found');
    }
  }

  private saveTokens(tokens: any): void {
    fs.writeFileSync(this.tokenPath, JSON.stringify(tokens, null, 2));
    console.log('Tokens saved to', this.tokenPath);
  }

  getAuthUrl(): string {
    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: [
        'https://www.googleapis.com/auth/drive',
        'https://www.googleapis.com/auth/drive.file',
      ],
      prompt: 'consent',
    });
  }

  async setCredentialsFromCode(code: string): Promise<void> {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.oauth2Client.setCredentials(tokens);
    this.saveTokens(tokens);
  }

  async listFiles(
    pageSize: number = 10,
    query?: string,
    folderId?: string
  ): Promise<drive_v3.Schema$File[]> {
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

  async getFile(fileId: string): Promise<drive_v3.Schema$File> {
    const response = await this.drive.files.get({
      fileId,
      fields: 'id, name, mimeType, size, createdTime, modifiedTime, parents, webViewLink, description',
    });

    return response.data;
  }

  async downloadFile(fileId: string): Promise<Buffer> {
    const response = await this.drive.files.get(
      {
        fileId,
        alt: 'media',
      },
      { responseType: 'arraybuffer' }
    );

    return Buffer.from(response.data as ArrayBuffer);
  }

  async exportFile(fileId: string, mimeType: string): Promise<Buffer> {
    const response = await this.drive.files.export(
      {
        fileId,
        mimeType,
      },
      { responseType: 'arraybuffer' }
    );

    return Buffer.from(response.data as ArrayBuffer);
  }

  async searchFiles(query: string, pageSize: number = 10): Promise<drive_v3.Schema$File[]> {
    const searchQuery = `name contains '${query}' and trashed = false`;
    return this.listFiles(pageSize, searchQuery);
  }

  async createFile(
    name: string,
    content: string | Buffer,
    mimeType: string,
    parentId?: string
  ): Promise<drive_v3.Schema$File> {
    const fileMetadata: drive_v3.Schema$File = {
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

  async updateFile(
    fileId: string,
    content: string | Buffer,
    mimeType?: string
  ): Promise<drive_v3.Schema$File> {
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

  async deleteFile(fileId: string): Promise<void> {
    await this.drive.files.delete({ fileId });
  }

  async createFolder(name: string, parentId?: string): Promise<drive_v3.Schema$File> {
    const fileMetadata: drive_v3.Schema$File = {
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

  async copyFile(fileId: string, newName: string, parentId?: string): Promise<drive_v3.Schema$File> {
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

  async moveFile(fileId: string, newParentId: string): Promise<drive_v3.Schema$File> {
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

  async shareFile(
    fileId: string,
    email: string,
    role: 'reader' | 'writer' | 'commenter' = 'reader'
  ): Promise<void> {
    await this.drive.permissions.create({
      fileId,
      requestBody: {
        type: 'user',
        role,
        emailAddress: email,
      },
    });
  }

  async getFilePermissions(fileId: string): Promise<drive_v3.Schema$Permission[]> {
    const response = await this.drive.permissions.list({
      fileId,
      fields: 'permissions(id, emailAddress, role, type)',
    });

    return response.data.permissions || [];
  }

  isAuthenticated(): boolean {
    const credentials = this.oauth2Client.credentials;
    return !!(credentials && (credentials.access_token || credentials.refresh_token));
  }
}
